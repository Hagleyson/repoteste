import "server-only";
import { OpenAI } from "openai";

const client = new OpenAI({
	apiKey: process.env.OPENAI_API_KEY,
});

let assistantCache: Record<string, AssistantData & { internalId: string }> = {};
let internalIdToPublicMap: Record<string, string> = {};
let assistantsInitialized = false;

export interface ThreadData {
	id: string;
	creationTimestamp: number;
}

export interface MessageData {
	id: string;
	role: "user" | "assistant";
	content: string;
}

export interface AssistantData {
	id: string;
	name: string;
}

export interface UserMessageData extends MessageData {
	id: string;
	role: "user";
}

export interface AssistantMessageData extends MessageData {
	id: string;
	role: "assistant";
	assistantId: string;
}

export interface OptimisticMessageData {
	id?: string;
	role: "user-optimistic" | "assistant-optimistic";
	content: string;
}

export interface OptimisticUserMessageData extends OptimisticMessageData {
	role: "user-optimistic";
}

export interface OptimisticAssistantMessageData extends OptimisticMessageData {
	role: "assistant-optimistic";
	assistantId: string;
}

export type ChatMessage =
	| UserMessageData
	| AssistantMessageData
	| OptimisticUserMessageData
	| OptimisticAssistantMessageData;

async function initializeAssistants(): Promise<void> {
	if (assistantsInitialized) return;

	const assistantIds = getAssistantIdsFromEnv();

	await Promise.all(
		assistantIds.map(async (internalId, index) => {
			const publicId = (index + 1).toString();
			try {
				const data = await client.beta.assistants.retrieve(internalId);

				assistantCache[publicId] = {
					internalId,
					id: publicId,
					name: data.name || `Agente ${publicId}`,
				};

				internalIdToPublicMap[internalId] = publicId;
			} catch (error) {
				console.error(
					`Failed to retrieve assistant ${internalId}:`,
					error
				);
			}
		})
	);

	assistantsInitialized = true;
}

function getAssistantIdsFromEnv(): string[] {
	const rawIds = process.env.OPENAI_ASSISTANT_IDS || "";
	return rawIds
		.split(";")
		.filter(Boolean)
		.map((id) => id.trim());
}

function getDefaultAssistantIndex(): number {
	const defaultIndex = parseInt(
		process.env.OPENAI_DEFAULT_ASSISTANT_IDX || "1",
		10
	);
	return isNaN(defaultIndex) ? 1 : defaultIndex;
}

export async function openAiCreateThread(
	ownerUserId: string,
	initialUserMessage: string
): Promise<ThreadData> {
	const thread = await client.beta.threads.create({
		messages: [
			{
				content: initialUserMessage,
				role: "user",
			},
		],
		metadata: {
			ownerUserId,
		},
	});

	return {
		id: thread.id,
		creationTimestamp: thread.created_at,
	};
}

export async function openAiGetMessages(
	threadId: string
): Promise<ChatMessage[]> {
	await initializeAssistants();

	const result = await client.beta.threads.messages.list(threadId, {
		query: {
			limit: 20,
			order: "desc",
		},
	});

	const messages: (UserMessageData | AssistantMessageData)[] = [];

	result.data.forEach((message) => {
		if (message.role === "user") {
			messages.push({
				id: message.id,
				content:
					message.content[0].type === "text"
						? message.content[0].text.value
						: "",
				role: "user",
			});
		} else if (message.assistant_id) {
			const publicAssistantId =
				internalIdToPublicMap[message.assistant_id] ||
				message.assistant_id;

			messages.push({
				id: message.id,
				content:
					message.content[0].type === "text"
						? message.content[0].text.value
						: "",
				role: "assistant",
				assistantId: publicAssistantId,
			});
		}
	});

	return messages.reverse();
}

export async function openAiAddUserMessageToThread(
	threadId: string,
	content: string
): Promise<void> {
	await client.beta.threads.messages.create(threadId, {
		content,
		role: "user",
	});
}

export async function openAiProcessAssistantResponse(
	threadId: string,
	assistantId: string
): Promise<string> {
	await initializeAssistants();

	const run = await client.beta.threads.runs.create(threadId, {
		assistant_id: assistantId,
	});

	return run.id;
}

export type RunStatus = "running" | "completed" | "failed";

export async function openAiGetRunStatus(
	threadId: string,
	runId: string
): Promise<RunStatus> {
	const run = await client.beta.threads.runs.retrieve(threadId, runId);

	if (run.status === "completed") {
		return "completed";
	} else if (run.status === "failed") {
		return "failed";
	} else {
		return "running";
	}
}

export async function openAiDeleteThread(threadId: string): Promise<void> {
	await client.beta.threads.del(threadId);
}

export async function listAssistants(): Promise<AssistantData[]> {
	await initializeAssistants();

	return Object.values(assistantCache).map((assistant) => ({
		id: assistant.id,
		name: assistant.name,
	}));
}

export function getAssistantInternalId(publicId: string): string | null {
	if (!assistantCache[publicId]) return null;
	return assistantCache[publicId].internalId;
}

export function getAssistantByPublicId(publicId: string): AssistantData | null {
	if (!assistantCache[publicId]) return null;
	return {
		name: assistantCache[publicId].name,
		id: assistantCache[publicId].id,
	};
}

export async function getAssistantByInternalId(
	internalId: string
): Promise<AssistantData | null> {
	await initializeAssistants();

	const publicId = internalIdToPublicMap[internalId];
	if (!publicId || !assistantCache[publicId]) return null;

	return {
		id: publicId,
		name: assistantCache[publicId].name,
	};
}

export async function getDefaultAssistant(): Promise<
	AssistantData & { internalId: string }
> {
	await initializeAssistants();

	const defaultIndex = getDefaultAssistantIndex();
	const publicId = defaultIndex.toString();

	if (!assistantCache[publicId]) {
		const firstAssistantId = Object.keys(assistantCache)[0];
		if (!firstAssistantId) {
			throw new Error("No assistants available");
		}
		return assistantCache[firstAssistantId];
	}

	return assistantCache[publicId];
}
