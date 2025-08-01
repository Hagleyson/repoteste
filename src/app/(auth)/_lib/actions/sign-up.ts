"use server";

import { ActionData } from "@/app/(auth)/_lib/utils/action-data";
import { z } from "zod";
import {
	CognitoException,
	cognitoSignUp,
	cognitoAdminConfirmSignUp,
	cognitoSignIn,
} from "@/server/clients/cognito";
import { mapCognitoError } from "@/app/(auth)/_lib/utils/error-mapping";
import { setAuthenticatedUserTokens } from "@/server/auth/session";
import {
	updatePaymentDynamoDB,
	verifyPaymentDynamoDB,
} from "@/server/clients/dynamodb";

const schema = z
	.object({
		name: z.string().min(1, "O nome não pode ser vazio"),
		email: z.string().email("O e-mail deve ser válido"),
		phone: z.string().min(1, "O telefone não pode ser vazio"),
		password: z
			.string()
			.min(8, "A senha deve ter no mínimo 8 caracteres")
			.regex(/[0-9]/, "A senha deve conter pelo menos 1 número")
			.regex(/[A-Z]/, "A senha deve conter pelo menos 1 letra maiúscula")
			.regex(
				/[a-z]/,
				"A confirmação de senha deve conter pelo menos 1 letra minúscula"
			),
		passwordConfirm: z.string(),
	})
	.refine((data) => data.password === data.passwordConfirm, {
		message: "A confirmação de senha é inválida",
		path: ["passwordConfirm"],
	});

type actionData = ActionData<typeof schema, "password" | "passwordConfirm">;

export default async function SignUp(
	_: unknown,
	formData: FormData
): Promise<actionData & { redirectTo?: string }> {
	const name = formData.get("name") as string;
	const email = formData.get("email") as string;
	const phone = formData.get("phone") as string;

	// Formatar telefone para o padrão E.164 (adicionar +55 para Brasil se necessário)
	const formattedPhone = phone ? formatPhoneToE164(phone) : phone;
	const password = formData.get("password") as string;
	const passwordConfirm = formData.get("passwordConfirm") as string;

	const validationResult = schema.safeParse({
		name,
		email,
		phone,
		password,
		passwordConfirm,
	});
	if (!validationResult.success) {
		const { formErrors, fieldErrors } = validationResult.error.flatten();
		return {
			errors: { formErrors, fieldErrors },
			payload: { name, email, phone },
		};
	}

	try {
		console.log("Iniciando cadastro do usuário:", { email, name });
		console.log("Aguardando processamento do cadastro...");

		// Cadastrar usuário no Cognito
		await cognitoSignUp(email, password, name, formattedPhone);

		// Confirmar usuário automaticamente
		console.log("Tentando confirmar usuário automaticamente:", email);
		try {
			const payment = await verifyPaymentDynamoDB(email);

			if (payment.status === false) {
				return {
					errors: {
						formErrors: [
							"Esse e-mail não possui pagamento ativo, por favor, faça o pagamento para continuar.",
						],
					},
					payload: { name, email, phone },
				};
			}
			await cognitoAdminConfirmSignUp(email);
			console.log(
				"✅ Usuário",
				email,
				"confirmado automaticamente pelo admin"
			);
			await updatePaymentDynamoDB(email, true);
		} catch (confirmError) {
			console.error("Erro ao confirmar usuário:", confirmError);
			throw confirmError;
		}

		console.log("Usuário confirmado com sucesso!");

		// Fazer login automático
		console.log("Realizando login automático após cadastro...");
		try {
			// Aguardar um momento para garantir que o usuário está pronto para login
			await new Promise((resolve) => setTimeout(resolve, 2000));

			const tokens = await cognitoSignIn(email, password);
			console.log("Setting user tokens in cookies");

			// Configurar a sessão do usuário
			await setAuthenticatedUserTokens(
				tokens.refreshToken,
				tokens.accessToken,
				tokens.idToken,
				tokens.expiresIn
			);

			// Retornar o redirecionamento ao invés de usar redirect()
			return {
				redirectTo: "/chat",
			};
		} catch (loginError) {
			console.error("Erro ao fazer login automático:", loginError);
			// Se falhar o login automático, redirecionar para a página de login
			return {
				redirectTo: "/sign-in",
			};
		}
	} catch (error: unknown) {
		console.error("Erro ao cadastrar usuário:", error);
		if (error instanceof CognitoException) {
			return {
				errors: mapCognitoError(error),
				payload: { name, email, phone },
			};
		}

		return {
			errors: { formErrors: ["Erro desconhecido"] },
			payload: { name, email, phone },
		};
	}
}

function formatPhoneToE164(phone: string): string {
	// Remover todos os caracteres não numéricos
	const numbers = phone.replace(/\D/g, "");

	// Se o número começa com 0, remover
	const withoutLeadingZero = numbers.startsWith("0")
		? numbers.slice(1)
		: numbers;

	// Se o número não começa com 55, adicionar
	const withCountryCode = withoutLeadingZero.startsWith("55")
		? withoutLeadingZero
		: `55${withoutLeadingZero}`;

	// Adicionar o + no início
	return `+${withCountryCode}`;
}

