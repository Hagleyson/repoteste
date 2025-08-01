"use server";

import React from "react";
import SidebarLink from "@/app/(private)/chat/_lib/components/sidebar/sidebar-link";
import { dynamodbListConversations } from "@/server/clients/dynamodb";

interface SidebarChatsProps {
	userId: string;
}

export default async function SidebarChats({ userId }: SidebarChatsProps) {
	const conversations = await dynamodbListConversations(userId);

	return (
		<div className={"flex flex-col gap-2 h-full"}>
			{conversations
				.map((conversation) => (
					<SidebarLink
						key={conversation.conversationId}
						text={conversation.name}
						href={`/chat/${conversation.conversationId}?agent=${conversation.assistantId}`}
						conversationData={{
							id: conversation.conversationId,
							title: conversation.name,
						}}
					/>
				))
				.reverse()}
		</div>
	);
}
