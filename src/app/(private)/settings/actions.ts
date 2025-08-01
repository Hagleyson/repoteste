"use server";

import { getAuthenticatedUserDataFromHeaders } from "@/server/auth/headers";
import { createKiwifyCheckoutUrl } from "@/server/clients/kiwify";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export type SubscriptionData = Readonly<Omit<any, "productId">>;

export async function getSubscriptionData(): Promise<SubscriptionData> {
	const internalHeaders = await headers();
	const userId = getAuthenticatedUserDataFromHeaders(internalHeaders).id;
	const activeSubscriptionInfo = {
		id: "1",
		productId: "1",
		name: "Plano PRO",
		currency: "BRL",
		amount: 100,
		metadata: {
			subtitle: "Plano PRO",
			upsides: ["Plano PRO"],
		},
	};
	return activeSubscriptionInfo!;
}

export async function checkUserCanceledSubscription(): Promise<boolean> {
	const internalHeaders = await headers();
	const userId = getAuthenticatedUserDataFromHeaders(internalHeaders).id;
	return true;
}

export async function getPlans(): Promise<any[]> {
	return [
		{
			id: "1",
			name: "Plano PRO",
			currency: "BRL",
			amount: 369,
			metadata: {
				subtitle: "Plano PRO",
				upsides: [
					"Planejamento completo com apoio dos 7 agentes inteligentes",
					"Jornada guiada da ideia à monetização com IA",
					"Estratégias personalizadas para perfis, metas e nichos",
					"Execução acelerada com automações e validações em tempo real",
				],
			},
		},
	];
}

export async function redirectToCheckoutSessionUrl(planId: string) {
	const internalHeaders = await headers();
	const userEmail =
		getAuthenticatedUserDataFromHeaders(internalHeaders).email;
	const url = await createKiwifyCheckoutUrl(userEmail);
	redirect(url);
}

