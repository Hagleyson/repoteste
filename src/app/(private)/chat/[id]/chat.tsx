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
	UserMessageData,
} from "@/server/clients/openai";
import Image from "next/image";
import { Suspense, useEffect, useOptimistic, useRef, useState } from "react";
import Markdown from "react-markdown";

interface ChatProps {
	messages: ChatMessage[];
}

function UserMessage(data: UserMessageData | OptimisticUserMessageData) {
	return (
		<div className="w-full flex justify-end pt-5">
			<div className="flex items-center justify-end max-w-[70%] rounded-3xl px-5 py-2.5 bg-purple-900 text-white">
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

	const [currentRunId, setCurrentRunId] = useState<string | null>(null);
	const [isProcessing, setIsProcessing] = useState(false);

	// Polling para verificar status do run
	useEffect(() => {
		if (!currentRunId || !isProcessing) return;

		let timeoutId: NodeJS.Timeout;
		let isActive = true;
		let pollCount = 0;
		const MAX_POLLS = 60; // Máximo de 60 tentativas (1 minuto)

		const pollStatus = async () => {
			if (!isActive || pollCount >= MAX_POLLS) {
				if (pollCount >= MAX_POLLS) {
					console.warn(
						"⚠️ [CHAT] Timeout máximo atingido para o run"
					);
					setIsProcessing(false);
					setCurrentRunId(null);
				}
				return;
			}

			pollCount++;

			try {
				const result = await getRunStatusChat(
					conversationId,
					currentRunId
				);

				if (result.status === "completed") {
					setIsProcessing(false);
					setCurrentRunId(null);
					// Recarrega a página para mostrar as novas mensagens
					window.location.reload();
				} else if (result.status === "failed") {
					setIsProcessing(false);
					setCurrentRunId(null);
					console.error("❌ [CHAT] Run falhou");
				}
				// Se ainda está rodando, agenda próxima verificação
				else if (result.status === "running") {
					timeoutId = setTimeout(pollStatus, 1000);
				}
			} catch (error) {
				console.error("❌ [CHAT] Erro ao verificar status:", error);
				setIsProcessing(false);
				setCurrentRunId(null);
			}
		};

		// Inicia o polling
		pollStatus();

		// Cleanup function
		return () => {
			isActive = false;
			if (timeoutId) {
				clearTimeout(timeoutId);
			}
		};
	}, [currentRunId, isProcessing, conversationId]);

	const handleSubmit = async (formData: FormData) => {
		const message = formData.get("message") as string;

		if (!agent || isProcessing) {
			return;
		}

		setIsProcessing(true);

		// Adiciona mensagem otimista
		addOptimisticMessage([
			{
				content: message,
				role: "user-optimistic",
				id: "optimistic",
			},
		]);

		try {
			const result = await sendConversationMessage(
				conversationId,
				formData,
				agent.id
			);

			if ("error" in result) {
				console.error(
					"❌ [CHAT] Erro ao enviar mensagem:",
					result.error
				);
				console.error("🔍 Detalhes do erro:", {
					type: result.error.type,
					details: result.error.details,
					fullError: result.error,
				});
				setIsProcessing(false);
				return;
			}

			if ("runId" in result) {
				setCurrentRunId(result.runId);
				// O isProcessing já está true, então o polling começará automaticamente
			}
		} catch (error) {
			console.error("❌ [CHAT] Erro inesperado:", error);
			setIsProcessing(false);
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

