"use server";

import { z } from "zod";
import { ActionData } from "@/app/(auth)/_lib/utils/action-data";
import { verifyPaymentDynamoDB } from "@/server/clients/dynamodb";
import { redirect } from "next/navigation";

import { createKiwifyCheckoutUrl } from "@/server/clients/kiwify";
import { isRedirectError } from "next/dist/client/components/redirect";

const schema = z.object({
	email: z.string().email(),
});

type actionData = ActionData<typeof schema>;

export default async function verifyPayment(
	_: unknown,
	formData: FormData
): Promise<actionData> {
	const email = formData.get("email") as string;

	const validationResult = schema.safeParse({ email });
	if (!validationResult.success) {
		const { formErrors, fieldErrors } = validationResult.error.flatten();
		return { errors: { formErrors, fieldErrors }, payload: { email } };
	}

	try {
		const payment = await verifyPaymentDynamoDB(email);
		console.log("payment", payment);
		if (payment.status === false) {
			const url = await createKiwifyCheckoutUrl();
			redirect(url);
		} else if (
			payment.status === true &&
			payment.isRegisteredCognito === true
		) {
			redirect("/sign-in");
		} else {
			redirect("/sign-up?email=" + email);
		}
	} catch (error) {
		console.log("error verifyPayment", error);
		if (isRedirectError(error)) {
			// Deixa o Next redirecionar normalmente
			throw error;
		}
		return {
			errors: { formErrors: ["Erro desconhecido"] },
			payload: { email },
		};
	}
}

