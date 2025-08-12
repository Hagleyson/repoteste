import { useState, useEffect, useCallback } from "react";
import { ChatMessage } from "@/server/clients/gemini";

interface UseMessagesProps {
	initialMessages: ChatMessage[];
	conversationId: string;
}

export function useMessages({
	initialMessages,
	conversationId,
}: UseMessagesProps) {
	const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
	const [isUpdating, setIsUpdating] = useState(false);

	// Atualizar mensagens quando as props iniciais mudarem
	useEffect(() => {
		setMessages(initialMessages);
	}, [initialMessages]);

	// Função para buscar mensagens atualizadas
	const refreshMessages = useCallback(async () => {
		if (isUpdating) return;

		setIsUpdating(true);
		try {
			const response = await fetch(
				`/api/conversations/${conversationId}/messages`
			);
			if (response.ok) {
				const updatedMessages = await response.json();
				setMessages(updatedMessages);
			}
		} catch (error) {
			console.warn("⚠️ [HOOK] Erro ao atualizar mensagens:", error);
		} finally {
			setIsUpdating(false);
		}
	}, [conversationId, isUpdating]);

	// Função para adicionar mensagem otimista
	const addOptimisticMessage = useCallback((message: ChatMessage) => {
		setMessages((prev) => [...prev, message]);
	}, []);

	// Função para remover mensagem otimista
	const removeOptimisticMessage = useCallback((messageId: string) => {
		setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
	}, []);

	return {
		messages,
		isUpdating,
		refreshMessages,
		addOptimisticMessage,
		removeOptimisticMessage,
		setMessages,
	};
}

