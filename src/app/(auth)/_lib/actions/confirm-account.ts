"use server";

import { z } from "zod";
import { ActionData } from "@/app/(auth)/_lib/utils/action-data";
import {
	cognitoConfirm,
	CognitoException,
} from "@/server/clients/cognito";
import { redirect } from "next/navigation";
import { RedirectType } from "next/dist/client/components/redirect";
import { mapCognitoError } from "@/app/(auth)/_lib/utils/error-mapping";

const schema = z.object({
	email: z.string().email(),
	confirmationCode: z.string().min(1, "O código de confirmação não pode ser vazio"),
});

type actionData = ActionData<typeof schema, "confirmationCode">;

export default async function confirmAccount(_: unknown, formData: FormData): Promise<actionData> {
	const email = formData.get("email") as string;
	const confirmationCode = formData.get("confirmationCode") as string;

	const validationResult = schema.safeParse({ email, confirmationCode });
	if (!validationResult.success) {
		const { formErrors, fieldErrors } = validationResult.error.flatten();
		return { errors: { formErrors, fieldErrors }, payload: { email } };
	}

	try {
		await cognitoConfirm(email, confirmationCode);
	} catch (error: unknown) {
		if (error instanceof CognitoException) {
			return { errors: mapCognitoError(error), payload: { email } };
		}

		return { errors: { formErrors: ["Erro desconhecido"] }, payload: { email } };
	}

	redirect("/sign-in", RedirectType.replace);
}
