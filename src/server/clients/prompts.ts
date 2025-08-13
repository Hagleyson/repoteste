import "server-only";
import { readFileSync } from "fs";
import { join } from "path";

export interface PromptData {
	id: string;
	name: string;
	content: string;
	description: string;
}

// Cache para os prompts V2
const promptsCache: Record<string, PromptData> = {};
let promptsInitialized = false;

// Função para inicializar os prompts V2
export async function initializePrompts(): Promise<void> {
	if (promptsInitialized) {
		return;
	}

	try {
		// Define os prompts V2 disponíveis
		const promptsConfig = [
			{
				id: "1",
				name: "Criativando - Especialista em Criação de Conteúdo",
				file: "V2_conteudo.txt",
				description:
					"Especialista em criação de conteúdo disruptivo e viral",
			},
			{
				id: "2",
				name: "Criativando - Especialista em Iluminação Premium",
				file: "V2_Iluminacao.txt",
				description:
					"Especialista em iluminação que transforma qualquer ambiente",
			},
		];

		// Carrega cada prompt do arquivo
		for (const config of promptsConfig) {
			try {
				const filePath = join(process.cwd(), config.file);
				const content = readFileSync(filePath, "utf-8");

				promptsCache[config.id] = {
					id: config.id,
					name: config.name,
					content: content,
					description: config.description,
				};

				console.log(
					`✅ [PROMPTS] Prompt ${config.name} carregado com sucesso`
				);
			} catch (error) {
				console.error(
					`❌ [PROMPTS] Erro ao carregar prompt ${config.file}:`,
					error
				);
			}
		}

		promptsInitialized = true;
		console.log(
			`🎉 [PROMPTS] Todos os prompts V2 inicializados:`,
			Object.keys(promptsCache)
		);
	} catch (error) {
		console.error(`💥 [PROMPTS] Erro crítico na inicialização:`, error);
		promptsInitialized = false;
		throw error;
	}
}

// Função para listar todos os prompts disponíveis
export async function listPrompts(): Promise<PromptData[]> {
	await initializePrompts();

	return Object.values(promptsCache).map((prompt) => ({
		id: prompt.id,
		name: prompt.name,
		content: prompt.content,
		description: prompt.description,
	}));
}

// Função para obter um prompt específico por ID
export async function getPromptById(id: string): Promise<PromptData | null> {
	await initializePrompts();

	return promptsCache[id] || null;
}

// Função para obter o prompt padrão
export async function getDefaultPrompt(): Promise<PromptData> {
	await initializePrompts();

	const defaultPrompt = promptsCache["1"];
	if (!defaultPrompt) {
		throw new Error("Nenhum prompt disponível");
	}

	return defaultPrompt;
}

// Função para obter o conteúdo do prompt para uso no Gemini
export async function getPromptContentForGemini(
	promptId: string
): Promise<string> {
	const prompt = await getPromptById(promptId);
	if (!prompt) {
		throw new Error(`Prompt ${promptId} não encontrado`);
	}

	// Extrai o conteúdo do prompt (remove as tags <optimal_prompt>)
	const content = prompt.content
		.replace(/<optimal_prompt>/g, "")
		.replace(/<\/optimal_prompt>/g, "")
		.trim();
	return content;
}

