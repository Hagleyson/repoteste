"use client";

import ConversationForm from "@/app/(private)/chat/_lib/components/conversation/conversation-form";
import LoadingIndicator from "@/app/(private)/chat/_lib/components/ui/loading-indicator";
import { LoadingStep } from "@/app/(private)/chat/_lib/types/loading";
import { useLoadingState } from "@/app/(private)/chat/_lib/hooks/useLoadingState";
import {
	createConversation,
	getRunStatus,
	getAgentName,
} from "@/app/(private)/chat/actions";
import { useState, useEffect } from "react";
import { RunStatus } from "@/server/clients/gemini";
import { useRouter, useSearchParams } from "next/navigation";

export default function ChatPage() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const [formErrors, setFormErrors] = useState<string[]>([]);
	const [agentName, setAgentName] = useState<string>();

	const loadingSteps: LoadingStep[] = [
		{ message: "Iniciando conversa...", progress: 10 },
		{ message: "Conectando com o agente...", progress: 25 },
		{ message: "Processando sua mensagem...", progress: 40 },
		{ message: "Gerando resposta...", progress: 60 },
		{ message: "Finalizando processamento...", progress: 80 },
		{ message: "Redirecionando...", progress: 100 },
	];

	const {
		isLoading,
		message: loadingMessage,
		progress: loadingProgress,
		currentStep,
		startLoading,
		updateStep,
		updateProgress,
		updateMessage,
		stopLoading,
	} = useLoadingState(loadingSteps);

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
		try {
			startLoading();
			setFormErrors([]);

			// Etapa 1: Criar conversa
			await new Promise((resolve) => setTimeout(resolve, 800));
			updateStep(1);

			const result = await createConversation(formData);
			if ("error" in result) {
				setFormErrors([result.error]);
				return;
			}

			setAgentName(result.assistantName);

			// Etapa 2: Processar mensagem
			updateStep(2);

			let status: RunStatus = "running";
			let attempts = 0;
			const maxAttempts = 30; // Máximo de 30 segundos de espera

			while (status === "running" && attempts < maxAttempts) {
				await new Promise((resolve) => setTimeout(resolve, 1000));
				attempts++;

				// Etapa 3: Gerar resposta
				if (attempts === 1) {
					updateStep(3);
				}

				// Atualizar progresso baseado nas tentativas
				const baseProgress = 60; // Começa em 60% (etapa 3)
				const incrementProgress = Math.min(attempts * 1.5, 20); // Máximo de 20% adicional
				updateProgress(baseProgress + incrementProgress);

				const runStatusResult = await getRunStatus(
					result.conversationId,
					result.runId
				);
				status = runStatusResult.status;

				if (status === "running" && attempts > 1) {
					updateMessage(`${loadingSteps[3].message} (${attempts}s)`);
				}
			}

			if (status === "completed") {
				// Etapa 4: Finalizar
				updateStep(4);

				await new Promise((resolve) => setTimeout(resolve, 600));

				// Etapa 5: Redirecionar
				updateStep(5);

				// Pequeno delay para mostrar a mensagem de conclusão
				await new Promise((resolve) => setTimeout(resolve, 800));

				router.replace(
					`/chat/${result.conversationId}?agent=${formData.get("agent")}`
				);
			} else {
				setFormErrors(["Tempo limite excedido. Tente novamente."]);
			}
		} catch {
			setFormErrors(["Erro inesperado. Tente novamente."]);
		} finally {
			stopLoading();
		}
	};

	const placeholder = `Digite algo para iniciar uma conversa ${agentName ? "com " + agentName : ""}`;

	return (
		<div className="w-full h-full flex items-center justify-center">
			<div className="space-y-10 w-full h-auto mx-auto px-5 sm:px-10 lg:px-0 md:max-w-3xl lg:max-w-[40rem] xl:max-w-[48rem] flex flex-col lg:justify-center">
				<div className="basis-1/2 lg:basis-0 flex items-center justify-center">
					<h1 className="text-4xl font-bold text-center">
						{agentName
							? `${agentName}: Como posso ajudar?`
							: "Como posso ajudar?"}
					</h1>
				</div>

				{/* Indicador de Carregamento */}
				{isLoading && (
					<div className="basis-1/2 lg:basis-0 flex flex-col items-center">
						<LoadingIndicator
							message={loadingMessage}
							progress={loadingProgress}
							showSpinner={true}
							currentStep={currentStep}
							totalSteps={loadingSteps.length}
						/>
					</div>
				)}

				<div className="basis-1/2 lg:basis-0 flex flex-col">
					<ConversationForm
						placeholder={placeholder}
						errors={formErrors}
						onSubmit={handleSubmit}
						disabled={isLoading}
					/>
				</div>
			</div>
		</div>
	);
}

