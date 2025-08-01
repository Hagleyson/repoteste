"use server";

import { ActionData } from "@/app/(auth)/_lib/utils/action-data";
import { mapCognitoError } from "@/app/(auth)/_lib/utils/error-mapping";
import { setAuthenticatedUserTokens } from "@/server/auth/session";
import { CognitoException, cognitoSignIn } from "@/server/clients/cognito";
import { redirect, RedirectType } from "next/navigation";
import { z } from "zod";

const schema = z.object({
	email: z.string().email("O e-mail deve ser válido"),
	password: z.string().min(1, "A senha não pode ser vazia"),
});

type actionData = ActionData<typeof schema, "password">;

export async function signIn(
	_: unknown,
	formData: FormData
): Promise<actionData> {
	const email = formData.get("email") as string;
	const password = formData.get("password") as string;

	const validationResult = schema.safeParse({ email, password });
	if (!validationResult.success) {
		const { formErrors, fieldErrors } = validationResult.error.flatten();
		return { errors: { formErrors, fieldErrors }, payload: { email } };
	}

	try {
		const tokens = await cognitoSignIn(email, password);
		await setAuthenticatedUserTokens(
			tokens.refreshToken,
			tokens.accessToken,
			tokens.idToken,
			tokens.expiresIn
		);
	} catch (error) {
		if (error instanceof CognitoException) {
			return { errors: mapCognitoError(error), payload: { email } };
		}

		return {
			errors: { formErrors: ["Erro desconhecido"] },
			payload: { email },
		};
	}

	return redirect("/chat?agent=1", RedirectType.replace);
}
