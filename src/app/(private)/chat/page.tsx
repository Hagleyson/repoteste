"use client";

import ConversationForm from "@/app/(private)/chat/_lib/components/conversation/conversation-form";
import { createConversation, getRunStatus, getAgentName } from "@/app/(private)/chat/actions";
import { useState, useEffect } from "react";
import { RunStatus } from "@/server/clients/openai";
import { useRouter, useSearchParams } from "next/navigation";

export default function ChatPage() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const [formErrors, setFormErrors] = useState<string[]>([]);
	const [agentName, setAgentName] = useState<string>();

	const agentId = searchParams.get("agent");

	// Buscar o nome do agente quando o componente montar ou quando o agentId mudar
	useEffect(() => {
		async function fetchAgentName() {
			if (agentId) {
				const name = await getAgentName(agentId);
				if (name) {
					setAgentName(name);
				}
			}
		}
		fetchAgentName();
	}, [agentId]);

	const handleSubmit = async (formData: FormData) => {
		const result = await createConversation(formData);
		if ("error" in result) {
			setFormErrors([result.error]);
			return;
		}

		setAgentName(result.assistantName);

		let status: RunStatus = "running";
		while (status === "running") {
			await new Promise((resolve) => setTimeout(resolve, 1000));

			const runStatusResult = await getRunStatus(
				result.conversationId,
				result.runId
			);
			status = runStatusResult.status;
		}

		if (status === "completed") {
			router.replace(
				`/chat/${result.conversationId}?agent=${formData.get("agent")}`
			);
		}
	};

	const placeholder = `Digite algo para iniciar uma conversa ${agentName ? "com " + agentName : ""}`;

	return (
		<div className="w-full h-full flex items-center justify-center">
			<div className="space-y-10 w-full h-auto mx-auto px-5 sm:px-10 lg:px-0 md:max-w-3xl lg:max-w-[40rem] xl:max-w-[48rem] flex flex-col lg:justify-center">
				<div className="basis-1/2 lg:basis-0 flex items-center justify-center">
					<h1 className="text-4xl font-bold text-center">
						{agentName ? `${agentName}: Como posso ajudar?` : "Como posso ajudar?"}
					</h1>
				</div>
				<div className="basis-1/2 lg:basis-0 flex flex-col">
					<ConversationForm
						placeholder={placeholder}
						errors={formErrors}
						onSubmit={handleSubmit}
					/>
				</div>
			</div>
		</div>
	);
}
