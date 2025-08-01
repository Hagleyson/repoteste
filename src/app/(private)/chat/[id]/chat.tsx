"use client";

import ConversationForm from "@/app/(private)/chat/_lib/components/conversation/conversation-form";
import {
	getRunStatusChat,
	sendConversationMessage,
} from "@/app/(private)/chat/actions";
import {
	AssistantData,
	AssistantMessageData,
	ChatMessage,
	OptimisticUserMessageData,
	RunStatus,
	UserMessageData,
} from "@/server/clients/openai";
import Image from "next/image";
import { Suspense, useEffect, useOptimistic, useRef } from "react";
import Markdown from "react-markdown";

interface ChatProps {
	messages: ChatMessage[];
}

function UserMessage(data: UserMessageData | OptimisticUserMessageData) {
	return (
		<div className="w-full flex justify-end">
			<div className="flex items-center justify-end max-w-[70%] rounded-3xl px-5 py-2.5 bg-cGray text-white">
				<div className="whitespace-pre-wrap break-words leading-7 w-full">
					{data.content}
				</div>
			</div>
		</div>
	);
}

function AssistantMessage(data: AssistantMessageData) {
	return (
		<div className="flex gap-3 items-start justify-start">
			<Image
				className="size-12 border border-gray-200/20 rounded-full"
				src="/Logos/Logo.svg"
				alt="Logo"
				width={16}
				height={16}
			/>
			<div className="prose w-full break-words leading-7">
				<Markdown
					className="prose prose-neutral flex flex-col gap-3"
					components={{
						h3: ({ children, ...props }) => (
							<h3
								className="text-xl pb-3 border-b-[1px] border-b-base-content border-opacity-35"
								{...props}
							>
								{children}
							</h3>
						),
						ul: ({ children, ...props }) => (
							<ul
								className="list-disc list-inside space-y-1"
								{...props}
							>
								{children}
							</ul>
						),
						ol: ({ children, ...props }) => (
							<ol
								className={"list-decimal list-inside space-y-1"}
								{...props}
							>
								{children}
							</ol>
						),
						li: ({ children, ...props }) => (
							<li className="pl-2" {...props}>
								{children}
							</li>
						),
						p: ({ children, ...props }) => (
							<p className="m-0 p-0 inline" {...props}>
								{children}
							</p>
						),
					}}
				>
					{data.content}
				</Markdown>
			</div>
		</div>
	);
}

interface ChatProps {
	conversationId: string;
	agent: AssistantData | null;
	messages: ChatMessage[];
}

function MessageList({ messages }: Pick<ChatProps, "messages">) {
	const messagesEndRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (messagesEndRef.current) {
			messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
		}
	}, [messages]);

	return (
		<div className="w-full flex-1 overflow-y-auto flex">
			<div className="w-full flex flex-col gap-5">
				{messages.length === 0 && (
					<div className="text-center text-gray-400 mt-4">
						Digite algo para iniciar uma conversa
					</div>
				)}
				{messages.map((m: ChatMessage, index: number) => {
					if (m.role === "user" || m.role === "user-optimistic") {
						return <UserMessage key={index} {...m} />;
					} else if (m.role === "assistant") {
						return <AssistantMessage key={index} {...m} />;
					}
				})}
				<div ref={messagesEndRef}></div>
			</div>
		</div>
	);
}

export default function Chat({ conversationId, agent, messages }: ChatProps) {
	const [optimisticMessages, addOptimisticMessage] = useOptimistic<
		ChatMessage[],
		ChatMessage[]
	>(messages, (state, newMessage) => {
		return [...state, ...newMessage];
	});

	const handleSubmit = async (formData: FormData) => {
		const message = formData.get("message") as string;

		if (!agent) {
			return;
		}

		addOptimisticMessage([
			{
				content: message,
				role: "user-optimistic",
				id: "optimistic",
			},
		]);

		const result = await sendConversationMessage(
			conversationId,
			formData,
			agent.id,
		);

		let status: RunStatus = "running";
		while (status === "running") {
			await new Promise((resolve) => setTimeout(resolve, 1000));

			if ("conversationId" in result && "runId" in result) {
				const runStatusResult = await getRunStatusChat(
					result.conversationId,
					result.runId
				);
				status = runStatusResult.status;
			}
		}
	};

	const placeholder = `Digite algo para iniciar uma conversa ${agent ? `com ${agent.name}` : ""}`;

	return (
		<>
			<Suspense fallback={"TESTE"}>
				<MessageList messages={optimisticMessages} />
			</Suspense>
			<ConversationForm
				placeholder={placeholder}
				onSubmit={handleSubmit}
			/>
		</>
	);
}
