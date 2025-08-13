import "server-only";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
	dynamodbSaveMessage,
	dynamodbGetMessages,
	dynamodbDeleteThreadMessages,
} from "./dynamodb";
import {
	initializePrompts,
	listPrompts,
	getPromptContentForGemini,
} from "./prompts";

// Cliente Gemini - inicializado apenas quando necessário
let genAI: GoogleGenerativeAI | null = null;

// Configurações de timeout e retry
const GEMINI_TIMEOUT_MS = 30000; // 30 segundos
const GEMINI_MAX_RETRIES = 3;
const GEMINI_RETRY_DELAY_MS = 1000; // 1 segundo

function getGeminiClient(): GoogleGenerativeAI {
	try {
		console.log(
			`🔑 [GEMINI] getGeminiClient chamada, genAI existe: ${!!genAI}`
		);

		if (!genAI) {
			if (!process.env.GEMINI_API_KEY) {
				console.error(`❌ [GEMINI] GEMINI_API_KEY não configurada!`);
				throw new Error("GEMINI_API_KEY não configurada!");
			}

			// Valida se a API key tem formato válido
			const apiKey = process.env.GEMINI_API_KEY.trim();
			if (apiKey.length < 10) {
				console.error(
					`❌ [GEMINI] GEMINI_API_KEY parece ser inválida (muito curta)`
				);
				throw new Error("GEMINI_API_KEY inválida!");
			}

			console.log(
				`🔑 [GEMINI] Criando novo cliente Gemini com API key: ${apiKey.substring(0, 10)}...`
			);
			genAI = new GoogleGenerativeAI(apiKey);
			console.log(`✅ [GEMINI] Cliente Gemini criado com sucesso`);
		}

		return genAI;
	} catch (error) {
		console.error(`💥 [GEMINI] Erro crítico em getGeminiClient:`, error);
		throw error;
	}
}

const assistantCache: Record<string, AssistantData & { internalId: string }> =
	{};
const internalIdToPublicMap: Record<string, string> = {};
let assistantsInitialized = false;

// Sistema de armazenamento local para mensagens (substitui a persistência do OpenAI)
const messageStore: Record<string, ChatMessage[]> = {};
const threadStore: Record<string, { userId: string; createdAt: number }> = {};
const runStore: Record<
	string,
	{
		id: string;
		status: RunStatus;
		threadId: string;
		assistantId: string;
		createdAt: number;
	}
> = {};

// Controle para evitar sincronizações desnecessárias
const syncStatus: Record<string, { lastSync: number; isSyncing: boolean }> = {};

export interface ThreadData {
	id: string;
	creationTimestamp: number;
}

export interface MessageData {
	id: string;
	role: "user" | "assistant";
	content: string;
}

export interface AssistantData {
	id: string;
	name: string;
}

export interface UserMessageData extends MessageData {
	id: string;
	role: "user";
}

export interface AssistantMessageData extends MessageData {
	id: string;
	role: "assistant";
	assistantId: string;
}

export interface OptimisticMessageData {
	id?: string;
	role: "user-optimistic" | "assistant-optimistic";
	content: string;
}

export interface OptimisticUserMessageData extends OptimisticMessageData {
	role: "user-optimistic";
}

export interface OptimisticAssistantMessageData extends OptimisticMessageData {
	role: "assistant-optimistic";
	assistantId: string;
}

export type ChatMessage =
	| UserMessageData
	| AssistantMessageData
	| OptimisticUserMessageData
	| OptimisticAssistantMessageData;

async function initializeAssistants(): Promise<void> {
	console.log(
		`🚀 [GEMINI] initializeAssistants chamada, já inicializado: ${assistantsInitialized}`
	);

	if (assistantsInitialized) {
		console.log(`✅ [GEMINI] Assistentes já inicializados, retornando`);
		return;
	}

	try {
		console.log(`🔍 [GEMINI] Verificando variáveis de ambiente...`);
		console.log(
			`🔑 [GEMINI] GEMINI_API_KEY existe: ${!!process.env.GEMINI_API_KEY}`
		);

		if (!process.env.GEMINI_API_KEY) {
			throw new Error("GEMINI_API_KEY não configurada!");
		}

		// Valida se a API key tem formato válido
		const apiKey = process.env.GEMINI_API_KEY.trim();
		if (apiKey.length < 10) {
			throw new Error("GEMINI_API_KEY parece ser inválida (muito curta)");
		}

		// Testa se o cliente Gemini pode ser criado
		console.log(`🧪 [GEMINI] Testando criação do cliente Gemini...`);
		new GoogleGenerativeAI(apiKey);
		console.log(`✅ [GEMINI] Cliente Gemini testado com sucesso`);

		// Inicializa os prompts V2
		console.log(`🔧 [GEMINI] Inicializando prompts V2...`);
		await initializePrompts();

		// Limpa o cache anterior se existir
		Object.keys(assistantCache).forEach(
			(key) => delete assistantCache[key]
		);
		Object.keys(internalIdToPublicMap).forEach(
			(key) => delete internalIdToPublicMap[key]
		);

		// Obtém os prompts V2 disponíveis
		const prompts = await listPrompts();
		console.log(`📋 [GEMINI] Prompts V2 encontrados:`, prompts.length);

		if (prompts.length === 0) {
			throw new Error("Nenhum prompt V2 configurado!");
		}

		// Cria os assistentes baseados nos prompts V2
		for (const prompt of prompts) {
			try {
				console.log(
					`🔧 [GEMINI] Inicializando prompt ${prompt.name} com ID ${prompt.id}`
				);

				// Usa o ID do prompt como identificador público e interno
				assistantCache[prompt.id] = {
					internalId: prompt.id,
					id: prompt.id,
					name: prompt.name,
				};

				internalIdToPublicMap[prompt.id] = prompt.id;
				console.log(
					`✅ [GEMINI] Prompt ${prompt.name} inicializado com sucesso`
				);
			} catch (error) {
				console.error(
					`❌ [GEMINI] Falha ao inicializar prompt ${prompt.name}:`,
					error
				);
				throw error; // Re-throw para interromper a inicialização
			}
		}

		assistantsInitialized = true;
		console.log(
			`🎉 [GEMINI] Todos os assistentes inicializados:`,
			Object.keys(assistantCache)
		);
		console.log(`📊 [GEMINI] Cache final:`, assistantCache);
	} catch (error) {
		console.error(`💥 [GEMINI] Erro crítico na inicialização:`, error);
		assistantsInitialized = false; // Reset para permitir nova tentativa

		// Limpa o cache em caso de erro
		Object.keys(assistantCache).forEach(
			(key) => delete assistantCache[key]
		);
		Object.keys(internalIdToPublicMap).forEach(
			(key) => delete internalIdToPublicMap[key]
		);

		throw error; // Re-throw para que a action possa capturar
	}
}

export async function openAiCreateThread(
	ownerUserId: string,
	initialUserMessage: string
): Promise<ThreadData> {
	console.log(`🚀 [GEMINI] openAiCreateThread chamada com:`, {
		ownerUserId,
		messageLength: initialUserMessage.length,
	});

	// Para Gemini, criamos um ID único para o thread
	const threadId = `thread_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

	// Armazena informações do thread localmente
	threadStore[threadId] = {
		userId: ownerUserId,
		createdAt: Date.now(),
	};

	// Inicializa o array de mensagens para este thread
	messageStore[threadId] = [];

	// Adiciona a mensagem inicial do usuário ao store local
	const userMessage: UserMessageData = {
		id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
		role: "user",
		content: initialUserMessage.trim(),
	};

	messageStore[threadId].push(userMessage);
	console.log(
		`✅ [GEMINI] Thread ${threadId} criado com mensagem inicial do usuário`
	);

	// Salva a mensagem no DynamoDB
	try {
		await dynamodbSaveMessage(threadId, "user", initialUserMessage.trim());
		console.log(`💾 [GEMINI] Mensagem inicial salva no DynamoDB`);
	} catch (error) {
		console.error(
			`❌ [GEMINI] Erro ao salvar mensagem inicial no DynamoDB:`,
			error
		);
		// Continuar mesmo se falhar no DynamoDB
	}

	return {
		id: threadId,
		creationTimestamp: Date.now(),
	};
}

// Função para sincronizar mensagens do DynamoDB com o store local
async function syncMessagesFromDynamoDB(threadId: string): Promise<void> {
	// Evitar sincronizações simultâneas para o mesmo thread
	if (syncStatus[threadId]?.isSyncing) {
		console.log(
			`⏳ [GEMINI] Sincronização já em andamento para thread ${threadId}`
		);
		return;
	}

	// Se o store local está vazio, sempre sincronizar (ignorar proteção de tempo)
	const now = Date.now();
	const shouldForceSync =
		!messageStore[threadId] || messageStore[threadId].length === 0;

	if (
		!shouldForceSync &&
		syncStatus[threadId]?.lastSync &&
		now - syncStatus[threadId].lastSync < 5000
	) {
		console.log(
			`⏰ [GEMINI] Sincronização muito recente para thread ${threadId}, pulando...`
		);
		return;
	}

	try {
		syncStatus[threadId] = { lastSync: now, isSyncing: true };
		console.log(
			`🔄 [GEMINI] Iniciando sincronização para thread ${threadId}...`
		);

		const dynamoMessages = await dynamodbGetMessages(threadId);
		console.log(
			`📊 [GEMINI] Mensagens retornadas do DynamoDB: ${dynamoMessages.length}`
		);

		if (dynamoMessages.length > 0) {
			// Converter mensagens do DynamoDB para o formato local
			const localMessages: ChatMessage[] = dynamoMessages.map((msg) => {
				if (msg.role === "user") {
					return {
						id: msg.id,
						role: "user",
						content: msg.content,
					} as UserMessageData;
				} else {
					return {
						id: msg.id,
						role: "assistant",
						content: msg.content,
						assistantId: msg.assistantId || "",
					} as AssistantMessageData;
				}
			});

			// Atualizar o store local
			messageStore[threadId] = localMessages;
			console.log(
				`✅ [GEMINI] ${localMessages.length} mensagens sincronizadas do DynamoDB para thread ${threadId}`
			);
		} else {
			console.log(
				`⚠️ [GEMINI] Nenhuma mensagem encontrada no DynamoDB para thread ${threadId}`
			);
		}
	} catch (error) {
		console.error(
			`❌ [GEMINI] Erro ao sincronizar mensagens do DynamoDB:`,
			error
		);
		// Se houver erro, manter o store local como está
	} finally {
		syncStatus[threadId] = { lastSync: now, isSyncing: false };
	}
}

export async function openAiGetMessages(
	threadId: string
): Promise<ChatMessage[]> {
	console.log(
		`📨 [GEMINI] openAiGetMessages chamada para thread: ${threadId}`
	);

	// Sempre sincronizar se não houver mensagens no store local
	if (!messageStore[threadId] || messageStore[threadId].length === 0) {
		console.log(
			`🔄 [GEMINI] Store local vazio, forçando sincronização com DynamoDB...`
		);
		await syncMessagesFromDynamoDB(threadId);

		// Verificar novamente após sincronização
		if (!messageStore[threadId] || messageStore[threadId].length === 0) {
			console.log(
				`⚠️ [GEMINI] Store local ainda vazio após sincronização para thread ${threadId}`
			);
		}
	}

	const messages = messageStore[threadId] || [];
	console.log(
		`📊 [GEMINI] Total de mensagens retornadas: ${messages.length}`
	);
	return messages;
}

export async function openAiAddUserMessageToThread(
	threadId: string,
	content: string
): Promise<void> {
	console.log(`👤 [GEMINI] openAiAddUserMessageToThread chamada:`, {
		threadId,
		contentLength: content.length,
	});

	// Validações de entrada
	if (!threadId || typeof threadId !== "string") {
		throw new Error("threadId deve ser uma string válida");
	}
	if (!content || typeof content !== "string") {
		throw new Error("content deve ser uma string válida");
	}
	if (content.trim().length === 0) {
		throw new Error("content não pode estar vazio");
	}

	// Adiciona a mensagem do usuário ao store local
	const userMessage: UserMessageData = {
		id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
		role: "user",
		content: content.trim(), // Remove espaços em branco desnecessários
	};

	if (!messageStore[threadId]) {
		console.log(
			`📁 [GEMINI] Criando novo array de mensagens para thread ${threadId}`
		);
		messageStore[threadId] = [];
	}

	messageStore[threadId].push(userMessage);
	console.log(
		`✅ [GEMINI] Mensagem do usuário adicionada ao store local:`,
		messageStore[threadId].length,
		`mensagens no thread ${threadId}`
	);

	// Salvar no DynamoDB
	try {
		await dynamodbSaveMessage(threadId, "user", content.trim());
		console.log(`💾 [GEMINI] Mensagem do usuário salva no DynamoDB`);
	} catch (error) {
		console.error(
			`❌ [GEMINI] Erro ao salvar mensagem no DynamoDB:`,
			error
		);
		// Continuar mesmo se falhar no DynamoDB
	}

	console.log(
		`✅ [GEMINI] Mensagem do usuário adicionada ao thread ${threadId}`
	);
	console.log(
		`📊 [GEMINI] Total de mensagens no thread ${threadId}: ${messageStore[threadId].length}`
	);
}

// Função auxiliar para adicionar resposta do assistente ao histórico
export async function addAssistantMessageToThread(
	threadId: string,
	assistantId: string,
	content: string
): Promise<void> {
	console.log(`💾 [GEMINI] addAssistantMessageToThread chamada:`, {
		threadId,
		assistantId,
		contentLength: content.length,
	});

	// Validações de entrada
	if (!threadId || typeof threadId !== "string") {
		throw new Error("threadId deve ser uma string válida");
	}
	if (!assistantId || typeof assistantId !== "string") {
		throw new Error("assistantId deve ser uma string válida");
	}
	if (!content || typeof content !== "string") {
		throw new Error("content deve ser uma string válida");
	}

	const assistantMessage: AssistantMessageData = {
		id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
		role: "assistant",
		content: content,
		assistantId: assistantId,
	};

	if (!messageStore[threadId]) {
		console.log(
			`📁 [GEMINI] Criando novo array de mensagens para thread ${threadId}`
		);
		messageStore[threadId] = [];
	}

	messageStore[threadId].push(assistantMessage);

	// Salvar no DynamoDB
	try {
		await dynamodbSaveMessage(threadId, "assistant", content, assistantId);
		console.log(`💾 [GEMINI] Mensagem do assistente salva no DynamoDB`);
	} catch (error) {
		console.error(
			`❌ [GEMINI] Erro ao salvar mensagem no DynamoDB:`,
			error
		);
		// Continuar mesmo se falhar no DynamoDB
	}

	console.log(
		`✅ [GEMINI] Mensagem do assistente adicionada ao thread ${threadId}`
	);

	// Log do estado final do store
	console.log(`📊 [GEMINI] Estado final do store para thread ${threadId}:`, {
		totalMessages: messageStore[threadId].length,
		userMessages: messageStore[threadId].filter(
			(msg) => msg.role === "user"
		).length,
		assistantMessages: messageStore[threadId].filter(
			(msg) => msg.role === "assistant"
		).length,
	});
}

// Função para limpar runs antigos (mais de 1 hora)
function cleanupOldRuns(): void {
	const oneHourAgo = Date.now() - 60 * 60 * 1000;
	const runIds = Object.keys(runStore);
	let cleanedCount = 0;

	runIds.forEach((runId) => {
		const run = runStore[runId];
		if (run.createdAt < oneHourAgo) {
			delete runStore[runId];
			cleanedCount++;
		}
	});

	if (cleanedCount > 0) {
		console.log(
			`🧹 [GEMINI] Limpeza: ${cleanedCount} runs antigos removidos`
		);
	}
}

// Função para limpar mensagens antigas (mais de 24 horas)
function cleanupOldMessages(): void {
	const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
	const threadIds = Object.keys(messageStore);
	let cleanedThreads = 0;

	threadIds.forEach((threadId) => {
		const thread = threadStore[threadId];
		if (thread && thread.createdAt < oneDayAgo) {
			delete messageStore[threadId];
			delete threadStore[threadId];
			cleanedThreads++;
		}
	});

	if (cleanedThreads > 0) {
		console.log(
			`🧹 [GEMINI] Limpeza: ${cleanedThreads} threads antigos removidos`
		);
	}
}

export async function openAiProcessAssistantResponse(
	threadId: string,
	assistantId: string
): Promise<string> {
	console.log(`🚀 [GEMINI] openAiProcessAssistantResponse chamada com:`, {
		threadId,
		assistantId,
	});

	// Validações de entrada
	if (!threadId || typeof threadId !== "string") {
		throw new Error("threadId deve ser uma string válida");
	}
	if (!assistantId || typeof assistantId !== "string") {
		throw new Error("assistantId deve ser uma string válida");
	}

	// Inicializa os assistentes se necessário
	console.log(
		`🔧 [GEMINI] Verificando se assistentes estão inicializados...`
	);
	await initializeAssistants();
	console.log(`✅ [GEMINI] Assistentes inicializados`);

	// Verifica se já existe um run em execução para este thread/assistente
	const existingRun = Object.values(runStore).find(
		(run) =>
			run.threadId === threadId &&
			run.assistantId === assistantId &&
			run.status === "running"
	);

	if (existingRun) {
		console.log(
			`⚠️ [GEMINI] Run já em execução para thread ${threadId} e assistente ${assistantId}`
		);
		return existingRun.id;
	}

	// Gera um ID único para o run
	const runId = `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
	console.log(`🆔 [GEMINI] Novo run criado: ${runId}`);

	// Cria o run e marca como em execução
	runStore[runId] = {
		id: runId,
		status: "running",
		threadId,
		assistantId,
		createdAt: Date.now(),
	};
	console.log(`📝 [GEMINI] Run criado no store:`, runStore[runId]);

	// Processa a resposta do Gemini imediatamente (não em background)
	try {
		console.log(
			`🔍 [GEMINI] Verificando mensagens do thread ${threadId}...`
		);

		// Busca as mensagens do thread
		const messages = messageStore[threadId] || [];
		console.log(
			`📨 [GEMINI] Mensagens encontradas no thread:`,
			messages.length
		);
		console.log(
			`🔍 [GEMINI] Detalhes das mensagens:`,
			messages.map((m) => ({
				role: m.role,
				content: m.content.substring(0, 50) + "...",
			}))
		);

		// Filtra apenas mensagens de usuário para enviar ao Gemini
		const userMessages = messages.filter((msg) => msg.role === "user");
		console.log(`👤 [GEMINI] Mensagens de usuário:`, userMessages.length);

		if (userMessages.length === 0) {
			console.log(`⚠️ [GEMINI] Nenhuma mensagem de usuário encontrada`);
			runStore[runId].status = "completed";
			return runId;
		}

		// Converte para o formato esperado pelo Gemini
		// NOTA: O prompt do sistema será adicionado na função generateGeminiResponse
		const geminiMessages = userMessages.map((msg) => ({
			role: "user",
			content: msg.content,
		}));

		console.log(
			`🔍 [GEMINI] Verificando assistente ${assistantId} no cache...`
		);
		console.log(`📋 [GEMINI] Cache atual:`, Object.keys(assistantCache));

		// Obtém o modelo do assistente
		let assistant: (AssistantData & { internalId: string }) | undefined;

		// Primeiro tenta buscar pelo ID público
		assistant = assistantCache[assistantId];

		// Se não encontrou, tenta buscar pelo nome do modelo
		if (!assistant) {
			const publicId = internalIdToPublicMap[assistantId];
			if (publicId) {
				assistant = assistantCache[publicId];
			}
		}

		if (!assistant) {
			console.error(
				`❌ [GEMINI] Assistente ${assistantId} não encontrado no cache`
			);
			console.error(
				`🔍 [GEMINI] Cache disponível:`,
				Object.keys(assistantCache)
			);
			console.error(
				`🔍 [GEMINI] Mapeamento de modelos:`,
				internalIdToPublicMap
			);
			runStore[runId].status = "failed";
			return runId;
		}

		console.log(
			`🤖 [GEMINI] Assistente encontrado:`,
			assistant.name,
			`(${assistant.internalId})`
		);

		// Gera a resposta usando o Gemini com retry
		console.log(`🔄 [GEMINI] Chamando generateGeminiResponse com retry...`);
		console.log(
			`🔍 [GEMINI] Parâmetros: modelNameOrId=${assistant.id}, assistantId=${assistantId}`
		);
		await generateGeminiResponseWithRetry(
			assistant.id, // Usa o ID público como modelNameOrId
			geminiMessages,
			threadId,
			assistant.id // Usa o ID público como assistantId para garantir consistência
		);

		// Marca o run como completado
		runStore[runId].status = "completed";
		console.log(`✅ [GEMINI] Run ${runId} marcado como completado`);
	} catch (error) {
		console.error("❌ [GEMINI] Erro ao processar resposta:", error);
		console.error(
			"🚨 [GEMINI] Stack trace:",
			error instanceof Error ? error.stack : "N/A"
		);
		runStore[runId].status = "failed";
		throw error; // Re-throw para que a action possa capturar
	}

	return runId;
}

export type RunStatus = "running" | "completed" | "failed";

// Função para debug - mostra o estado atual dos runs
export function getRunStatusDebug(): string {
	const runs = Object.values(runStore);
	const running = runs.filter((r) => r.status === "running").length;
	const completed = runs.filter((r) => r.status === "completed").length;
	const failed = runs.filter((r) => r.status === "failed").length;

	return `📊 [GEMINI] Status dos Runs: ${running} rodando, ${completed} completados, ${failed} falharam`;
}

export async function openAiGetRunStatus(
	threadId: string,
	runId: string
): Promise<RunStatus> {
	console.log(
		`🔍 [GEMINI] openAiGetRunStatus chamada para run ${runId} no thread ${threadId}`
	);

	// Validações de entrada
	if (!threadId || typeof threadId !== "string") {
		throw new Error("threadId deve ser uma string válida");
	}
	if (!runId || typeof runId !== "string") {
		throw new Error("runId deve ser uma string válida");
	}

	// Limpa runs e mensagens antigas antes de verificar
	cleanupOldRuns();
	cleanupOldMessages();

	// Verifica o status do run específico
	const run = runStore[runId];
	console.log(`📋 [GEMINI] Run encontrado no store:`, run);

	if (!run) {
		console.error(`❌ [GEMINI] Run ${runId} não encontrado no store`);
		console.log(`🔍 [GEMINI] Runs disponíveis:`, Object.keys(runStore));
		return "failed";
	}

	console.log(`📊 [GEMINI] Status atual do run: ${run.status}`);

	// Se o run foi marcado como completado ou falhou, retorna o status
	if (run.status === "completed" || run.status === "failed") {
		console.log(
			`✅ [GEMINI] Run ${runId} já finalizado com status: ${run.status}`
		);
		return run.status;
	}

	// Se ainda está rodando, verifica se há resposta do assistente
	console.log(
		`🔍 [GEMINI] Verificando mensagens do assistente no thread ${threadId}...`
	);
	const messages = messageStore[threadId] || [];
	console.log(`📨 [GEMINI] Total de mensagens no thread:`, messages.length);

	const hasAssistantResponse = messages.some(
		(msg) => msg.role === "assistant"
	);
	console.log(
		`🤖 [GEMINI] Resposta do assistente encontrada:`,
		hasAssistantResponse
	);

	if (hasAssistantResponse) {
		// Atualiza o status do run para completado
		run.status = "completed";
		console.log(
			`✅ [GEMINI] Run ${runId} completado - resposta encontrada`
		);
		return "completed";
	}

	// Verifica se o run está demorando muito (timeout configurável)
	const runAge = Date.now() - run.createdAt;
	console.log(`⏱️ [GEMINI] Idade do run: ${runAge}ms`);

	if (runAge > GEMINI_TIMEOUT_MS) {
		console.warn(`⚠️ [GEMINI] Run ${runId} expirou após ${runAge}ms`);
		run.status = "failed";
		return "failed";
	}

	// Log de debug para runs em execução
	console.log(`⏳ [GEMINI] Run ${runId} ainda em execução (${runAge}ms)`);
	return "running";
}

export async function openAiDeleteThread(threadId: string): Promise<void> {
	console.log(
		`🗑️ [GEMINI] openAiDeleteThread chamada para thread: ${threadId}`
	);

	// Deletar mensagens do DynamoDB
	try {
		await dynamodbDeleteThreadMessages(threadId);
		console.log(`🗑️ [GEMINI] Mensagens deletadas do DynamoDB`);
	} catch (error) {
		console.error(
			`❌ [GEMINI] Erro ao deletar mensagens do DynamoDB:`,
			error
		);
	}

	// Limpar store local
	delete messageStore[threadId];
	delete threadStore[threadId];
	delete runStore[threadId];

	console.log(`✅ [GEMINI] Thread ${threadId} deletado com sucesso`);
}

export async function listAssistants(): Promise<AssistantData[]> {
	await initializeAssistants();

	return Object.values(assistantCache).map((assistant) => ({
		id: assistant.id,
		name: assistant.name,
	}));
}

export async function getAssistantInternalId(
	publicId: string
): Promise<string | null> {
	console.log(
		`🔍 [GEMINI] getAssistantInternalId chamada com publicId: ${publicId}`
	);

	// Inicializa os assistentes se necessário
	console.log(
		`🔧 [GEMINI] Verificando se assistentes estão inicializados...`
	);
	await initializeAssistants();
	console.log(`✅ [GEMINI] Assistentes inicializados`);

	console.log(`🔍 [GEMINI] Cache atual:`, Object.keys(assistantCache));

	if (!assistantCache[publicId]) {
		console.log(
			`❌ [GEMINI] Assistente ${publicId} não encontrado no cache`
		);
		return null;
	}

	const internalId = assistantCache[publicId].internalId;
	console.log(
		`✅ [GEMINI] Assistente ${publicId} encontrado, internalId: ${internalId}`
	);
	return internalId;
}

export function getAssistantByPublicId(publicId: string): AssistantData | null {
	if (!assistantCache[publicId]) return null;
	return {
		name: assistantCache[publicId].name,
		id: assistantCache[publicId].id,
	};
}

export async function getAssistantByInternalId(
	internalId: string
): Promise<AssistantData | null> {
	await initializeAssistants();

	const publicId = internalIdToPublicMap[internalId];
	if (!publicId || !assistantCache[publicId]) return null;

	return {
		id: publicId,
		name: assistantCache[publicId].name,
	};
}

export async function getDefaultAssistant(): Promise<
	AssistantData & { internalId: string }
> {
	await initializeAssistants();

	// Sempre retorna o primeiro prompt V2 como padrão
	const publicId = "1";

	if (!assistantCache[publicId]) {
		const firstAssistantId = Object.keys(assistantCache)[0];
		if (!firstAssistantId) {
			throw new Error("No assistants available");
		}
		return assistantCache[firstAssistantId];
	}

	return assistantCache[publicId];
}

// Função auxiliar para gerar resposta do Gemini com retry
export async function generateGeminiResponseWithRetry(
	modelNameOrId: string,
	messages: { role: string; content: string }[],
	threadId?: string,
	assistantId?: string
): Promise<string> {
	let lastError: Error | null = null;

	for (let attempt = 1; attempt <= GEMINI_MAX_RETRIES; attempt++) {
		try {
			console.log(
				`🔄 [GEMINI] Tentativa ${attempt}/${GEMINI_MAX_RETRIES} para generateGeminiResponse`
			);

			const result = await generateGeminiResponse(
				modelNameOrId,
				messages,
				threadId,
				assistantId
			);

			if (attempt > 1) {
				console.log(`✅ [GEMINI] Sucesso na tentativa ${attempt}`);
			}

			return result;
		} catch (error) {
			lastError =
				error instanceof Error ? error : new Error(String(error));
			console.warn(
				`⚠️ [GEMINI] Tentativa ${attempt} falhou:`,
				lastError.message
			);

			if (attempt < GEMINI_MAX_RETRIES) {
				console.log(
					`⏳ [GEMINI] Aguardando ${GEMINI_RETRY_DELAY_MS}ms antes da próxima tentativa...`
				);
				await new Promise((resolve) =>
					setTimeout(resolve, GEMINI_RETRY_DELAY_MS)
				);
			}
		}
	}

	console.error(
		`💥 [GEMINI] Todas as ${GEMINI_MAX_RETRIES} tentativas falharam`
	);
	throw (
		lastError ||
		new Error("Falha ao gerar resposta após múltiplas tentativas")
	);
}

// Função auxiliar para gerar resposta do Gemini
export async function generateGeminiResponse(
	modelNameOrId: string,
	messages: { role: string; content: string }[],
	threadId?: string,
	assistantId?: string
): Promise<string> {
	console.log(`🎯 [GEMINI] generateGeminiResponse chamada com:`, {
		modelNameOrId,
		messagesCount: messages.length,
		threadId,
		assistantId,
	});

	// Validações de entrada
	if (!modelNameOrId || typeof modelNameOrId !== "string") {
		throw new Error("modelNameOrId deve ser uma string válida");
	}
	if (!Array.isArray(messages) || messages.length === 0) {
		throw new Error("messages deve ser um array não vazio");
	}

	// Determina se é um ID público (prompt V2)
	const actualModelName: string = "gemini-1.5-flash"; // Modelo padrão
	let actualAssistantId: string | undefined = assistantId;

	// Verifica se é um ID público (número)
	if (/^\d+$/.test(modelNameOrId)) {
		// É um ID público, busca o prompt correspondente
		await initializeAssistants();
		const assistant = assistantCache[modelNameOrId];
		if (!assistant) {
			throw new Error(
				`Assistente com ID ${modelNameOrId} não encontrado no cache`
			);
		}
		actualAssistantId = modelNameOrId; // Usa o ID público como assistantId
		console.log(
			`🔍 [GEMINI] ID público ${modelNameOrId} mapeado para prompt V2`
		);
	} else {
		// É um nome de modelo, verifica se existe
		await initializeAssistants();
		const publicId = internalIdToPublicMap[modelNameOrId];
		if (!publicId) {
			throw new Error(`Modelo ${modelNameOrId} não encontrado no cache`);
		}
		actualAssistantId = actualAssistantId || publicId; // Usa o ID público se não foi fornecido
		console.log(
			`🔍 [GEMINI] Modelo ${modelNameOrId} mapeado para ID público ${publicId}`
		);
	}

	try {
		console.log(`🔑 [GEMINI] Obtendo cliente Gemini...`);
		const client = getGeminiClient();
		console.log(`✅ [GEMINI] Cliente Gemini obtido com sucesso`);

		console.log(`🤖 [GEMINI] Obtendo modelo: ${actualModelName}`);
		const model = client.getGenerativeModel({
			model: actualModelName,
		});
		console.log(`✅ [GEMINI] Modelo obtido: ${actualModelName}`);

		// Se temos um assistantId, adiciona o prompt V2 como contexto
		let systemPrompt = "";
		console.log(
			`🔍 [GEMINI] Verificando assistantId: ${actualAssistantId}`
		);
		if (actualAssistantId) {
			try {
				console.log(
					`📋 [GEMINI] Tentando carregar prompt V2 para assistente ${actualAssistantId}...`
				);
				systemPrompt =
					await getPromptContentForGemini(actualAssistantId);
				console.log(
					`📋 [GEMINI] Prompt V2 carregado com sucesso para assistente ${actualAssistantId}`
				);
				console.log(
					`📏 [GEMINI] Tamanho do prompt: ${systemPrompt.length} caracteres`
				);
			} catch (error) {
				console.warn(`⚠️ [GEMINI] Erro ao carregar prompt V2:`, error);
				console.warn(
					`⚠️ [GEMINI] Stack trace:`,
					error instanceof Error ? error.stack : "N/A"
				);
			}
		} else {
			console.log(
				`⚠️ [GEMINI] Nenhum assistantId fornecido, não carregando prompt V2`
			);
		}

		// Converte as mensagens para o formato do Gemini
		console.log(`📝 [GEMINI] Convertendo mensagens para formato Gemini...`);

		// Cria array de mensagens incluindo o prompt do sistema se disponível
		const geminiMessages: Array<{
			role: string;
			parts: Array<{ text: string }>;
		}> = [
			// Adiciona o prompt do sistema como primeira mensagem se disponível
			...(systemPrompt
				? [
						{
							role: "user",
							parts: [{ text: systemPrompt }],
						},
					]
				: []),
			// Adiciona as mensagens da conversa
			...messages.map((msg) => ({
				role: msg.role === "user" ? "user" : "model",
				parts: [{ text: msg.content }],
			})),
		];

		console.log(
			`📝 [GEMINI] Mensagens convertidas para formato Gemini:`,
			geminiMessages.length
		);

		console.log(`🔄 [GEMINI] Chamando API do Gemini...`);
		console.log(`📤 [GEMINI] Dados enviados:`, {
			model: actualModelName,
			messages: geminiMessages.map((m) => ({
				role: m.role,
				content: m.parts[0].text,
			})),
		});

		// Adiciona timeout para a chamada da API
		const timeoutPromise = new Promise<never>((_, reject) => {
			setTimeout(
				() => reject(new Error("Timeout da API Gemini")),
				GEMINI_TIMEOUT_MS
			);
		});

		const apiPromise = model.generateContent({
			contents: geminiMessages,
		});

		const result = await Promise.race([apiPromise, timeoutPromise]);

		console.log(`📥 [GEMINI] Resposta bruta recebida do Gemini`);
		const response = await result.response;
		console.log(`📥 [GEMINI] Response processado`);

		const responseText = response.text();
		console.log(
			`✅ [GEMINI] Resposta recebida do Gemini (${responseText.length} caracteres)`
		);

		// Se temos threadId e assistantId, salva a resposta no histórico
		if (threadId && actualAssistantId) {
			console.log(`💾 [GEMINI] Salvando resposta no histórico...`);
			await addAssistantMessageToThread(
				threadId,
				actualAssistantId,
				responseText
			);
			console.log(`✅ [GEMINI] Resposta salva no histórico`);
		}

		return responseText;
	} catch (error) {
		console.error("❌ [GEMINI] Erro ao gerar resposta:", error);
		console.error(
			"🚨 [GEMINI] Stack trace:",
			error instanceof Error ? error.stack : "N/A"
		);
		console.error("🔍 [GEMINI] Detalhes do erro:", {
			modelNameOrId,
			actualModelName,
			messagesCount: messages.length,
			threadId,
			actualAssistantId,
			errorName: error instanceof Error ? error.name : "Unknown",
			errorMessage: error instanceof Error ? error.message : "Unknown",
		});

		// Re-throw com contexto adicional
		if (error instanceof Error) {
			throw new Error(
				`Falha ao gerar resposta do Gemini: ${error.message}`
			);
		} else {
			throw new Error("Falha ao gerar resposta do Gemini");
		}
	}
}

// Função para obter estatísticas de uso
export function getUsageStats(): {
	totalThreads: number;
	totalMessages: number;
	totalRuns: number;
	activeRuns: number;
} {
	const totalThreads = Object.keys(threadStore).length;
	const totalMessages = Object.values(messageStore).reduce(
		(sum, messages) => sum + messages.length,
		0
	);
	const totalRuns = Object.keys(runStore).length;
	const activeRuns = Object.values(runStore).filter(
		(run) => run.status === "running"
	).length;

	return {
		totalThreads,
		totalMessages,
		totalRuns,
		activeRuns,
	};
}

// Função para limpeza manual de dados antigos
export function cleanupOldData(): {
	threadsRemoved: number;
	messagesRemoved: number;
	runsRemoved: number;
} {
	const beforeStats = getUsageStats();

	cleanupOldRuns();
	cleanupOldMessages();

	const afterStats = getUsageStats();

	return {
		threadsRemoved: beforeStats.totalThreads - afterStats.totalThreads,
		messagesRemoved: beforeStats.totalMessages - afterStats.totalMessages,
		runsRemoved: beforeStats.totalRuns - afterStats.totalRuns,
	};
}

// Função para buscar assistente por nome do modelo
export async function getAssistantByModelName(
	modelName: string
): Promise<AssistantData | null> {
	console.log(
		`🔍 [GEMINI] getAssistantByModelName chamada com modelName: ${modelName}`
	);

	await initializeAssistants();

	// Procura no cache por internalId (nome do modelo)
	const publicId = internalIdToPublicMap[modelName];
	if (!publicId || !assistantCache[publicId]) {
		console.log(`❌ [GEMINI] Modelo ${modelName} não encontrado no cache`);
		console.log(
			`🔍 [GEMINI] Modelos disponíveis:`,
			Object.keys(internalIdToPublicMap)
		);
		return null;
	}

	console.log(
		`✅ [GEMINI] Modelo ${modelName} encontrado, publicId: ${publicId}`
	);
	return assistantCache[publicId];
}

// Função para obter o ID público de um modelo
export async function getPublicIdByModelName(
	modelName: string
): Promise<string | null> {
	console.log(
		`🔍 [GEMINI] getPublicIdByModelName chamada com modelName: ${modelName}`
	);

	await initializeAssistants();

	const publicId = internalIdToPublicMap[modelName];
	if (!publicId) {
		console.log(
			`❌ [GEMINI] Modelo ${modelName} não encontrado no mapeamento`
		);
		return null;
	}

	console.log(
		`✅ [GEMINI] Modelo ${modelName} mapeado para publicId: ${publicId}`
	);
	return publicId;
}

// Função para debug do cache
export function debugAssistantCache(): {
	assistantCache: Record<string, AssistantData & { internalId: string }>;
	internalIdToPublicMap: Record<string, string>;
	assistantsInitialized: boolean;
} {
	return {
		assistantCache,
		internalIdToPublicMap,
		assistantsInitialized,
	};
}

