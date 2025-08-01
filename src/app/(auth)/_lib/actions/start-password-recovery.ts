"use server";

import {
	CognitoException,
	cognitoStartPasswordRecovery,
} from "@/server/clients/cognito";
import { redirect } from "next/navigation";
import { RedirectType } from "next/dist/client/components/redirect";
import { ActionData } from "@/app/(auth)/_lib/utils/action-data";
import { z } from "zod";
import { mapCognitoError } from "@/app/(auth)/_lib/utils/error-mapping";

const schema = z.object({
	email: z.string().email("O e-mail deve ser válido"),
});

type actionData = ActionData<typeof schema, "email">;

export async function startPasswordRecovery(_: unknown, formData: FormData): Promise<actionData> {
	const email = formData.get("email") as string;

	const validationResult = schema.safeParse({ email });
	if (!validationResult.success) {
		const { formErrors, fieldErrors } = validationResult.error.flatten();
		return { errors: { formErrors, fieldErrors } };
	}

	try {
		await cognitoStartPasswordRecovery(email);
	} catch (error: unknown) {
		if (error instanceof CognitoException) {
			return { errors: mapCognitoError(error) };
		}

		return { errors: { formErrors: ["Erro desconhecido"] } };
	}

	redirect(`/reset-password?email=${email}`, RedirectType.replace);
}
