"use server";

import { dynamodbUpdateConversationName } from "@/server/clients/dynamodb";
import { getAuthenticatedUserDataFromHeaders } from "@/server/auth/headers";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function updateConversationName(
	conversationId: string,
	newName: string
): Promise<{ success: boolean; error?: string }> {
	try {
		// Validação do nome
		if (!newName || newName.trim().length === 0) {
			return {
				success: false,
				error: "Nome da conversa não pode estar vazio",
			};
		}

		if (newName.trim().length > 100) {
			return {
				success: false,
				error: "Nome da conversa muito longo (máximo 100 caracteres)",
			};
		}

		// Obter dados do usuário autenticado
		const internalHeaders = await headers();
		const userData = getAuthenticatedUserDataFromHeaders(internalHeaders);

		// Atualizar nome no DynamoDB
		await dynamodbUpdateConversationName(
			userData.id,
			conversationId,
			newName.trim()
		);

		// Revalidar a página para atualizar a UI
		revalidatePath(`/chat/${conversationId}`);
		revalidatePath("/chat");

		return { success: true };
	} catch (error) {
		console.error("❌ [UPDATE] Erro ao atualizar nome da conversa:", error);

		return {
			success: false,
			error: error instanceof Error ? error.message : "Erro desconhecido",
		};
	}
}

