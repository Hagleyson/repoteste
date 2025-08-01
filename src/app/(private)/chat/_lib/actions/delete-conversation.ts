"use server";

import { dynamodbDeleteConversation } from "@/server/clients/dynamodb";
import { getAuthenticatedUserDataFromHeaders } from "@/server/auth/headers";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export default async function deleteConversation(
	currentConversationPathname: string,
	conversationId: string
) {
	const internalHeaders = await headers();
	const userId = getAuthenticatedUserDataFromHeaders(internalHeaders).id;

	await dynamodbDeleteConversation(userId, conversationId);

	if (currentConversationPathname.includes(conversationId)) {
		redirect("/chat");
	}

	revalidatePath("/");
}

