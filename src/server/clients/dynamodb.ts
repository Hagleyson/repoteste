import {
	getAssistantByInternalId,
	getDefaultAssistant,
	ThreadData,
} from "@/server/clients/gemini";
import {
	DynamoDBClient,
	GetItemCommand,
	PutItemCommand,
	QueryCommand,
	UpdateItemCommand,
	DeleteItemCommand,
} from "@aws-sdk/client-dynamodb";
import { fromEnv } from "@aws-sdk/credential-provider-env";
import { v4 as uuidV4 } from "uuid";

const client = new DynamoDBClient({
	region: process.env.AWS_REGION,
	credentials: fromEnv(),
});

const CONVERSATION_TABLE =
	process.env.CONVERSATIONS_TABLE ||
	"arn:aws:dynamodb:sa-east-1:716695577835:table/catalizadores_conversations";
const PAYMENTS_HISTORY_TABLE = process.env.PAYMENTS_HISTORY_TABLE;

export interface ConversationData {
	userId: string;
	conversationId: string;
	assistantId: string;
	creationTimestamp: number;
	threadId: string;
	name: string;
}

export interface MessageData {
	id: string;
	threadId: string;
	role: "user" | "assistant";
	content: string;
	assistantId?: string;
	timestamp: number;
}

async function countUserItems(userId: string): Promise<number> {
	const command = new QueryCommand({
		TableName: CONVERSATION_TABLE,
		KeyConditionExpression: "UserId = :userId",
		ExpressionAttributeValues: {
			":userId": { S: userId },
		},
		Select: "COUNT",
	});

	const { Count } = await client.send(command);
	return Count || 0;
}

export async function verifyPaymentDynamoDB(
	email: string
): Promise<{ status: boolean; isRegisteredCognito: boolean }> {
	const command = new GetItemCommand({
		TableName: PAYMENTS_HISTORY_TABLE,
		Key: {
			email: { S: email },
		},
	});

	const { Item } = await client.send(command);
	console.log("Item", Item);

	if (!Item || Item.status.S !== "true") {
		return {
			status: false,
			isRegisteredCognito: false,
		};
	}

	return {
		status: true,
		isRegisteredCognito: Item.isRegisteredCognito?.BOOL ?? false,
	};
}

export async function createPaymentDynamoDB(
	email: string,
	status: string
): Promise<void> {
	const command = new PutItemCommand({
		TableName: PAYMENTS_HISTORY_TABLE,
		Item: {
			email: { S: email },
			status: { S: status },
			createdAt: { S: new Date().toISOString() },
			updatedAt: { S: new Date().toISOString() },
		},
	});

	await client.send(command);
}
export async function updatePaymentDynamoDB(
	email: string,
	isRegisteredCognito: boolean
): Promise<void> {
	const getPayment = new GetItemCommand({
		TableName: PAYMENTS_HISTORY_TABLE,
		Key: {
			email: { S: email },
		},
	});

	const { Item } = await client.send(getPayment);

	if (!Item) {
		return;
	}

	const command = new PutItemCommand({
		TableName: PAYMENTS_HISTORY_TABLE,
		Item: {
			email: Item.email,
			status: Item.status,
			isRegisteredCognito: { BOOL: isRegisteredCognito },
			createdAt: Item.createdAt || { S: new Date().toISOString() },
			updatedAt: { S: new Date().toISOString() },
		},
	});

	await client.send(command);
}
async function dynamoDbGetConversationName(userId: string): Promise<string> {
	const userItems = await countUserItems(userId);
	return `Chat ${userItems + 1}`;
}

export async function dynamodbCreateConversation(
	userId: string,
	assistantId: string,
	threadData: ThreadData
): Promise<ConversationData> {
	const conversationId = uuidV4();
	const conversationName = await dynamoDbGetConversationName(userId);

	const command = new UpdateItemCommand({
		TableName: CONVERSATION_TABLE,
		Key: {
			UserId: { S: userId },
			ConversationId: { S: conversationId },
		},
		UpdateExpression:
			"SET CreationTimestamp = :creationTimestamp, ThreadId = :threadId, ConversationName = :conversationName, AssistantId = :assistantId, Deleted = :deleted",
		ExpressionAttributeValues: {
			":creationTimestamp": {
				N: threadData.creationTimestamp.toString(),
			},
			":threadId": { S: threadData.id },
			":conversationName": { S: conversationName },
			":assistantId": { S: assistantId },
			":deleted": { BOOL: false },
		},
		ReturnValues: "ALL_NEW",
	});

	await client.send(command);

	return {
		userId,
		conversationId: conversationId,
		assistantId: assistantId,
		creationTimestamp: threadData.creationTimestamp,
		threadId: threadData.id,
		name: conversationName,
	};
}

export async function dynamodbCheckUserConversation(
	userId: string
): Promise<ConversationData | undefined> {
	// Validação do userId
	if (!userId || userId.trim() === "") {
		console.error(
			"❌ [DYNAMODB] dynamodbCheckUserConversation: userId inválido:",
			userId
		);
		throw new Error("userId não pode ser vazio ou nulo");
	}

	console.log(`🔍 [DYNAMODB] Verificando conversa para usuário: ${userId}`);

	try {
		const command = new QueryCommand({
			TableName: CONVERSATION_TABLE,
			KeyConditionExpression: "UserId = :userId",
			ExpressionAttributeValues: {
				":userId": { S: userId },
			},
		});

		console.log(`📡 [DYNAMODB] Enviando comando para DynamoDB...`);
		const { Items, Count } = await client.send(command);
		console.log(
			`✅ [DYNAMODB] Resposta recebida: ${Count} itens encontrados`
		);

		if (Count === 0 || !Items) {
			console.log(
				`📭 [DYNAMODB] Nenhuma conversa encontrada para usuário ${userId}`
			);
			return undefined;
		}

		const item = Items[0];
		console.log(`📋 [DYNAMODB] Item encontrado:`, {
			conversationId: item.ConversationId?.S,
			threadId: item.ThreadId?.S,
			assistantId: item.AssistantId?.S,
		});

		const defaultAssistant = await getDefaultAssistant();
		const assistantId = item.AssistantId?.S || defaultAssistant.internalId;
		let assistantMask = await getAssistantByInternalId(assistantId);

		if (!assistantMask) {
			console.log(
				`⚠️ [DYNAMODB] Assistente não encontrado, usando padrão`
			);
			assistantMask = defaultAssistant;
		}

		const conversationData = {
			userId: userId,
			assistantId: assistantMask.id,
			conversationId: item.ConversationId.S!.toString(),
			creationTimestamp: Number(item.CreationTimestamp.N),
			threadId: item.ThreadId.S!.toString(),
			name: item.ConversationName.S!.toString(),
		};

		console.log(
			`✅ [DYNAMODB] Conversa retornada com sucesso:`,
			conversationData
		);
		return conversationData;
	} catch (error) {
		console.error(
			`💥 [DYNAMODB] Erro ao verificar conversa do usuário ${userId}:`,
			error
		);
		throw error;
	}
}

export async function dynamodbGetConversation(
	userId: string,
	conversationId: string
): Promise<ConversationData | undefined> {
	const command = new GetItemCommand({
		TableName: CONVERSATION_TABLE,
		Key: {
			UserId: { S: userId },
			ConversationId: { S: conversationId },
		},
	});

	const { Item } = await client.send(command);

	if (!Item) {
		return undefined;
	}

	const defaultAssistant = await getDefaultAssistant();

	const assistantId = Item.AssistantId?.S || defaultAssistant.id;

	return {
		userId: userId,
		conversationId: conversationId,
		assistantId: assistantId,
		creationTimestamp: Number(Item.CreationTimestamp.N),
		threadId: Item.ThreadId.S!.toString(),
		name: Item.ConversationName.S!.toString(),
	};
}

export async function dynamodbListConversations(
	userId: string
): Promise<ConversationData[]> {
	const command = new QueryCommand({
		TableName: CONVERSATION_TABLE,
		KeyConditionExpression: "UserId = :userId",
		FilterExpression: "Deleted = :deleted",
		ExpressionAttributeValues: {
			":userId": { S: userId },
			":deleted": { BOOL: false },
		},
	});

	const { Items, Count } = await client.send(command);

	if (Count === 0 || !Items) {
		return [];
	}

	const defaultAssistant = await getDefaultAssistant();

	const sortedItems = [...Items].sort((a, b) => {
		return (
			parseInt(b.CreationTimestamp.N!) - parseInt(a.CreationTimestamp.N!)
		);
	});

	const conversations: ConversationData[] = [];

	for (const item of sortedItems) {
		const storedAssistantId =
			item.AssistantId?.S || defaultAssistant.internalId;
		let publicId = defaultAssistant.id;

		const assistant = await getAssistantByInternalId(storedAssistantId);
		if (assistant) {
			publicId = assistant.id;
		}

		conversations.push({
			userId: userId,
			conversationId: item.ConversationId.S!.toString(),
			assistantId: publicId,
			creationTimestamp: Number(item.CreationTimestamp.N),
			threadId: item.ThreadId.S!.toString(),
			name: item.ConversationName.S!.toString(),
		});
	}

	return conversations;
}

export async function dynamodbUpdateConversationName(
	userId: string,
	conversationId: string,
	newName: string
): Promise<void> {
	console.log(
		`🔄 [DYNAMODB] Atualizando nome da conversa ${conversationId} para: ${newName}`
	);

	const command = new UpdateItemCommand({
		TableName: CONVERSATION_TABLE,
		Key: {
			UserId: { S: userId },
			ConversationId: { S: conversationId },
		},
		UpdateExpression: "SET ConversationName = :conversationName",
		ExpressionAttributeValues: {
			":conversationName": { S: newName },
		},
	});

	try {
		await client.send(command);
		console.log(
			`✅ [DYNAMODB] Nome da conversa ${conversationId} atualizado com sucesso`
		);
	} catch (error) {
		console.error(
			`❌ [DYNAMODB] Erro ao atualizar nome da conversa ${conversationId}:`,
			error
		);
		throw error;
	}
}

export async function dynamodbDeleteConversation(
	userId: string,
	conversationId: string
): Promise<void> {
	const timestampInMilliseconds = Date.now();
	const timestampInSeconds = Math.floor(timestampInMilliseconds / 1000);

	console.log(
		`Deleting conversation ${conversationId} for user ${userId}, timestamp: ${timestampInSeconds}`
	);

	const command = new UpdateItemCommand({
		TableName: CONVERSATION_TABLE,
		Key: {
			UserId: { S: userId },
			ConversationId: { S: conversationId },
		},
		UpdateExpression:
			"SET Deleted = :deleted, DeleteTimestamp = :deleteTimestamp",
		ExpressionAttributeValues: {
			":deleted": { BOOL: true },
			":deleteTimestamp": { N: timestampInSeconds.toString() },
		},
	});

	await client.send(command);
}

// Função para salvar mensagem no DynamoDB
export async function dynamodbSaveMessage(
	threadId: string,
	role: "user" | "assistant",
	content: string,
	assistantId?: string
): Promise<void> {
	const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
	const timestamp = Date.now();

	// Usar a estrutura da tabela de conversas existente
	const command = new PutItemCommand({
		TableName: CONVERSATION_TABLE,
		Item: {
			UserId: { S: "system" }, // Usar um userId fixo para mensagens do sistema
			ConversationId: { S: messageId }, // Usar messageId como ConversationId
			ThreadId: { S: threadId },
			MessageRole: { S: role }, // Novo campo para o papel da mensagem
			MessageContent: { S: content }, // Novo campo para o conteúdo da mensagem
			MessageTimestamp: { N: timestamp.toString() }, // Novo campo para timestamp
			...(assistantId && { AssistantId: { S: assistantId } }),
			CreationTimestamp: { N: timestamp.toString() },
			ConversationName: { S: `Message_${role}` },
			Deleted: { BOOL: false },
		},
	});

	try {
		await client.send(command);
		console.log(`✅ [DYNAMODB] Mensagem salva com sucesso: ${messageId}`);
	} catch (error) {
		console.error(`❌ [DYNAMODB] Erro ao salvar mensagem:`, error);
		throw error;
	}
}

// Função para recuperar todas as mensagens de um thread
export async function dynamodbGetMessages(
	threadId: string
): Promise<MessageData[]> {
	const command = new QueryCommand({
		TableName: CONVERSATION_TABLE,
		KeyConditionExpression: "UserId = :userId",
		FilterExpression: "ThreadId = :threadId",
		ExpressionAttributeValues: {
			":userId": { S: "system" },
			":threadId": { S: threadId },
		},
		ScanIndexForward: true, // Ordem cronológica
	});

	try {
		console.log(
			`🔍 [DYNAMODB] Executando query para thread ${threadId}...`
		);
		const { Items } = await client.send(command);
		console.log(
			`📊 [DYNAMODB] Items retornados da query: ${Items?.length || 0}`
		);

		if (!Items || Items.length === 0) {
			console.log(
				`⚠️ [DYNAMODB] Nenhum item retornado da query para thread ${threadId}`
			);
			return [];
		}

		const messages: MessageData[] = Items.map((item) => ({
			id: item.ConversationId.S!,
			threadId: item.ThreadId.S!,
			role: item.MessageRole.S! as "user" | "assistant",
			content: item.MessageContent.S!,
			assistantId: item.AssistantId?.S,
			timestamp: Number(item.MessageTimestamp.N),
		}));

		// Ordenar por timestamp
		messages.sort((a, b) => a.timestamp - b.timestamp);

		console.log(
			`✅ [DYNAMODB] ${messages.length} mensagens recuperadas para thread ${threadId}`
		);
		return messages;
	} catch (error) {
		console.error(`❌ [DYNAMODB] Erro ao recuperar mensagens:`, error);
		throw error;
	}
}

// Função para deletar todas as mensagens de um thread
export async function dynamodbDeleteThreadMessages(
	threadId: string
): Promise<void> {
	// Primeiro, buscar todas as mensagens do thread
	const messages = await dynamodbGetMessages(threadId);

	if (messages.length === 0) {
		return;
	}

	// Deletar cada mensagem individualmente
	const deletePromises = messages.map(async (message) => {
		const command = new DeleteItemCommand({
			TableName: CONVERSATION_TABLE,
			Key: {
				UserId: { S: "system" },
				ConversationId: { S: message.id },
			},
		});

		try {
			await client.send(command);
		} catch (error) {
			console.error(
				`❌ [DYNAMODB] Erro ao deletar mensagem ${message.id}:`,
				error
			);
		}
	});

	await Promise.all(deletePromises);
	console.log(
		`✅ [DYNAMODB] ${messages.length} mensagens deletadas do thread ${threadId}`
	);
}

