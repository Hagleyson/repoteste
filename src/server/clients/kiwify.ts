import "server-only";
import { cognitoGetUserAccess } from "./cognito";
import { createPaymentDynamoDB } from "./dynamodb";

export const KIWIFY_CLIENT_SECRET = process.env.KIWIFY_CLIENT_SECRET || "";
export const KIWIFY_CLIENT_ID = process.env.KIWIFY_CLIENT_ID || "";
export const KIWIFY_ACCOUNT_ID = process.env.KIWIFY_ACCOUNT_ID || "";
export const KIWIFY_PRODUCT_ID = process.env.KIWIFY_PRODUCT_ID || "";
export const KIWIFY_CHECKOUT_URL = process.env.KIWIFY_CHECKOUT_URL || "";

export interface KiwifyOrder {
	order_id: string;
	order_status: string;
	payment_method: string;
	customer: {
		email: string;
		name: string;
		phone: string;
	};
	product: {
		id: string;
		name: string;
		price: number;
	};
	created_at: string;
	updated_at: string;
}

export interface KiwifyPlan {
	id: string;
	name: string;
	amount: number;
	currency: string;
	metadata?: {
		subtitle?: string;
		upsides?: string[];
	};
}

// Função para criar URL de checkout
export async function createKiwifyCheckoutUrl(): Promise<string> {
	return KIWIFY_CHECKOUT_URL;
}

// Função para verificar se um usuário tem acesso ao produto
export async function hasProductAccess(email: string): Promise<boolean> {
	return await cognitoGetUserAccess(email);
}

// Função para processar webhook
export async function handleKiwifyWebhook(payload: string): Promise<boolean> {
	// Temporariamente desabilita a verificação da assinatura para testes
	// TODO: Implementar verificação correta da assinatura
	// if (!verifyWebhookSignature(signature, payload)) {
	//     console.error("❌ Assinatura do webhook inválida");
	//     throw new Error("Assinatura inválida");
	// }

	const data = JSON.parse(payload);
	console.log("📦 Dados do webhook:", data);

	// Busca os campos corretos do Kiwify
	const email = data.Customer?.email;
	const orderStatus = data.order_status || data.webhook_event_type;

	if (!email) {
		console.error("❌ Email não encontrado nos dados do webhook");
		throw new Error("Email não encontrado");
	}

	// Como é acesso vitalício, só processamos o pagamento aprovado
	if (
		orderStatus === "paid" ||
		orderStatus === "order_approved" ||
		orderStatus === "approved"
	) {
		await createPaymentDynamoDB(
			email,
			orderStatus === "paid" ? "true" : "false"
		);
		console.log(
			"✅ Compra aprovada - Acesso vitalício concedido para:",
			email
		);
		return true;
	}
	console.log("⚠️ Status não processado:", orderStatus);
	return false;
}

export async function kiwifyGetProductPlans(): Promise<KiwifyPlan[]> {
	try {
		const response = await fetch(
			`https://api.kiwify.com/v1/products/${KIWIFY_PRODUCT_ID}/plans`,
			{
				headers: {
					Authorization: `Bearer ${KIWIFY_CLIENT_SECRET}`,
					"Content-Type": "application/json",
				},
			}
		);

		if (!response.ok) {
			throw new Error("Falha ao buscar planos do Kiwify");
		}

		const data = await response.json();
		return data.plans || [];
	} catch (error) {
		console.error("Erro ao buscar planos:", error);
		return [];
	}
}

