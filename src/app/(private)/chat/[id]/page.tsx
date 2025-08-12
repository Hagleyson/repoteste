"use server";

import React, { Suspense } from "react";
import Chat from "@/app/(private)/chat/[id]/chat";
import { getConversationMessages } from "@/app/(private)/chat/actions";
import { getAssistantByPublicId } from "@/server/clients/gemini";

export default async function ChatPage({
	params,
	searchParams,
}: {
	params: Promise<{ id: string }>;
	searchParams: Promise<{ agent: string }>;
}) {
	const id = (await params).id;
	const rawAgentId = (await searchParams).agent;
	const messages = await getConversationMessages(id);
	const agent = getAssistantByPublicId(rawAgentId);

	return (
		<div className="w-full h-full max-h-[90vh] mx-auto px-5 pb-3 sm:px-10 lg:px-0 md:max-w-3xl lg:max-w-[40rem] xl:max-w-[48rem] flex flex-col gap-8">
			<Suspense>
				<Chat agent={agent} conversationId={id} messages={messages} />
			</Suspense>
		</div>
	);
}

