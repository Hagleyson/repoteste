"use server";

import React from "react";
import SidebarLink from "@/app/(private)/chat/_lib/components/sidebar/sidebar-link";
import { dynamodbListConversations } from "@/server/clients/dynamodb";

interface SidebarChatsProps {
	userId: string;
}

export default async function SidebarChats({ userId }: SidebarChatsProps) {
	try {
		console.log("🔍 [SIDEBAR] Carregando conversas para usuário:", userId);
		const conversations = await dynamodbListConversations(userId);
		console.log("📋 [SIDEBAR] Conversas encontradas:", conversations.length);

		if (conversations.length === 0) {
			return (
				<div className="text-center text-gray-400 p-4">
					<p>Nenhuma conversa encontrada</p>
					<p className="text-sm">Crie uma nova conversa para começar</p>
				</div>
			);
		}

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
	} catch (error) {
		console.error("❌ [SIDEBAR] Erro ao carregar conversas:", error);
		
		return (
			<div className="text-center text-red-400 p-4">
				<p>Erro ao carregar conversas</p>
				<p className="text-sm">Tente recarregar a página</p>
			</div>
		);
	}
}
