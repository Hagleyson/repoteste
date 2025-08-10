"use server";

import {
	ActionErrorResponse,
	buildActionErrorResponse,
} from "@/app/_lib/utils/errors";
import { getAuthenticatedUserDataFromHeaders } from "@/server/auth/headers";
import {
	dynamodbCheckUserConversation,
	dynamodbCreateConversation,
	dynamodbGetConversation,
} from "@/server/clients/dynamodb";
import {
	AssistantData,
	ChatMessage,
	getAssistantByInternalId,
	getAssistantInternalId,
	getDefaultAssistant,
	listAssistants,
	openAiAddUserMessageToThread,
	openAiCreateThread,
	openAiGetMessages,
	openAiGetRunStatus,
	openAiProcessAssistantResponse,
	RunStatus,
} from "@/server/clients/openai";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { z } from "zod";

const inputSchema = z.object({
	message: z.string().min(1, "A mensagem não pode ser vazia"),
	agent: z.string().optional().nullish(),
});

function buildStateErrorResponse(error: ActionErrorResponse) {
	return {
		error: error,
	};
}

export async function checkUserConversation(
	redirectIfTrue: boolean,
	redirectIfFalse: boolean
): Promise<void> {
	const internalHeaders = await headers();
	const userId = getAuthenticatedUserDataFromHeaders(internalHeaders).id;
	const conversationData = await dynamodbCheckUserConversation(userId);

	if (conversationData && redirectIfTrue) {
		redirect(
			`/chat/${conversationData.conversationId}?agent=${conversationData.assistantId}`,
			RedirectType.replace
		);
	}

	if (!conversationData && redirectIfFalse) {
		redirect("/chat", RedirectType.replace);
	}
}

export async function createConversation(formData: FormData): Promise<
	| {
			conversationId: string;
			runId: string;
			assistantName: string;
	  }
	| { error: string }
> {
	const initialUserMessage = formData.get("message") as string;
	const initialAgent = formData.get("agent") as string;

	const validationResult = inputSchema.safeParse({
		message: initialUserMessage,
		agent: initialAgent,
	});
	if (!validationResult.success) {
		return {
			error:
				"Invalid input: " +
				validationResult.error.errors.map((e) => e.message).join(", "),
		};
	}

	try {
		const internalHeaders = await headers();
		const userId = getAuthenticatedUserDataFromHeaders(internalHeaders).id;

		const threadData = await openAiCreateThread(userId, initialUserMessage);
		const defaultAssistant = await getDefaultAssistant();
		const agentInternalId = await getAssistantInternalId(
			initialAgent || defaultAssistant.id
		);
		if (!agentInternalId) {
			return {
				error: "Invalid agent",
			};
		}

		const agent = await getAssistantByInternalId(agentInternalId);

		if (!agent) {
			throw new Error("Invalid agent");
		}

		const runId = await openAiProcessAssistantResponse(
			threadData.id,
			agentInternalId
		);

		const conversationData = await dynamodbCreateConversation(
			userId,
			agentInternalId,
			threadData
		);

		return {
			conversationId: conversationData.conversationId,
			assistantName: agent.name,
			runId: runId,
		};
	} catch (error) {
		const errorMessage =
			error instanceof Error ? error.message : "Unknown error";
		return { error: `Failed to create conversation: ${errorMessage}` };
	}
}

export async function getRunStatus(
	conversationId: string,
	runId: string
): Promise<{
	status: RunStatus;
}> {
	const internalHeaders = await headers();
	const userId = getAuthenticatedUserDataFromHeaders(internalHeaders).id;
	const conversationData = await dynamodbGetConversation(
		userId,
		conversationId
	);

	return {
		status: await openAiGetRunStatus(conversationData!.threadId, runId),
	};
}

export async function getRunStatusChat(
	conversationId: string,
	runId: string
): Promise<{
	status: RunStatus;
}> {
	const internalHeaders = await headers();
	const userId = getAuthenticatedUserDataFromHeaders(internalHeaders).id;
	const conversationData = await dynamodbGetConversation(
		userId,
		conversationId
	);
	const runStatus = await openAiGetRunStatus(
		conversationData!.threadId,
		runId
	);

	if (runStatus === "completed") {
		revalidatePath(`/chat/${conversationId}`);
	}

	return {
		status: runStatus,
	};
}

export async function getConversationMessages(
	conversationId: string
): Promise<ChatMessage[]> {
	await checkUserConversation(false, true);

	const internalHeaders = await headers();
	const userId = getAuthenticatedUserDataFromHeaders(internalHeaders).id;
	const conversationData = await dynamodbGetConversation(
		userId,
		conversationId
	);

	return await openAiGetMessages(conversationData!.threadId);
}

export async function sendConversationMessage(
	conversationId: string,
	formData: FormData,
	agent: string
): Promise<
	| {
			conversationId: string;
			runId: string;
	  }
	| { error: ActionErrorResponse }
> {
	const initialUserMessage = formData.get("message") as string;

	const validationResult = inputSchema.safeParse({
		message: initialUserMessage,
	});
	if (!validationResult.success) {
		const error = buildActionErrorResponse(
			"invalid_input",
			validationResult.error.errors.map((e) => ({
				message: e.message,
				context: e.path.join("."),
			}))
		);
		return buildStateErrorResponse(error);
	}

	const agentInternalId = await getAssistantInternalId(agent);
	if (!agentInternalId) {
		const error = buildActionErrorResponse("invalid_input", [
			{ message: "Invalid agent" },
		]);
		return buildStateErrorResponse(error);
	}

	try {
		const internalHeaders = await headers();
		const userId = getAuthenticatedUserDataFromHeaders(internalHeaders).id;
		const conversationData = await dynamodbGetConversation(
			userId,
			conversationId
		);

		await openAiAddUserMessageToThread(
			conversationData!.threadId,
			initialUserMessage
		);

		const runId = await openAiProcessAssistantResponse(
			conversationData!.threadId,
			agentInternalId
		);

		return {
			conversationId: conversationData!.conversationId,
			runId: runId,
		};
	} catch (error) {
		const errorMessage =
			error instanceof Error ? error.message : "Unknown error";
		return {
			error: buildActionErrorResponse("unknown_error", [
				{ message: errorMessage },
			]),
		};
	}
}

export async function getAllAssistants(): Promise<
	AssistantData[] | { error: string }
> {
	try {
		return await listAssistants();
	} catch (error) {
		const errorMessage =
			error instanceof Error ? error.message : "Unknown error";
		return { error: `Failed to create conversation: ${errorMessage}` };
	}
}

export async function getAgentName(agentId: string) {
	try {
		const assistants = await listAssistants();
		const selectedAgent = assistants.find((a) => a.id === agentId);
		return selectedAgent?.name;
	} catch (error) {
		console.error("Erro ao buscar nome do agente:", error);
		return null;
	}
}

