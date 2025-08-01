"use server";

import { z } from "zod";
import {
	cognitoConfirmPasswordRecovery,
	CognitoException,
} from "@/server/clients/cognito";
import { redirect, RedirectType } from "next/navigation";
import { ActionData } from "@/app/(auth)/_lib/utils/action-data";
import { mapCognitoError } from "@/app/(auth)/_lib/utils/error-mapping";

const schema = z.object({
	email: z.string().email(),
	confirmationCode: z.string(),
	password: z
		.string()
		.min(8, "A senha deve ter no mínimo 8 caracteres")
		.regex(/[0-9]/, "A senha deve conter pelo menos 1 número")
		.regex(/[A-Z]/, "A senha deve conter pelo menos 1 letra maiúscula")
		.regex(/[a-z]/, "A senha deve conter pelo menos 1 letra minúscula"),
	passwordConfirm: z.string().min(1, "A confirmação de senha não pode ser vazia"),
}).refine(data => data.password === data.passwordConfirm, {
	message: "A confirmação de senha é inválida",
	path: ["passwordConfirm"],
});

type actionData = ActionData<typeof schema, "password" | "passwordConfirm">;

export async function confirmPasswordRecovery(_: unknown, formData: FormData): Promise<actionData> {
	const email = formData.get("email") as string;
	const confirmationCode = formData.get("confirmationCode") as string;
	const password = formData.get("password") as string;
	const passwordConfirm = formData.get("passwordConfirm") as string;

	const validationResult = schema.safeParse({
		email,
		confirmationCode,
		password,
		passwordConfirm,
	});
	if (!validationResult.success) {
		const { formErrors, fieldErrors } = validationResult.error.flatten();
		return {
			errors: { formErrors, fieldErrors },
			payload: { email },
		};
	}


	try {
		await cognitoConfirmPasswordRecovery(email, confirmationCode, password);
	} catch (error) {
		if (error instanceof CognitoException) {
			return { errors: mapCognitoError(error) };
		}

		return { errors: { formErrors: ["Erro desconhecido"] } };
	}

	redirect("/sign-in", RedirectType.replace);
}
