import { ActionErrors } from "@/app/(auth)/_lib/utils/action-data";
import { CognitoException } from "@/server/clients/cognito";

export function mapCognitoError(error: CognitoException): ActionErrors<unknown> {
	switch (error.type) {
		case "invalid_credentials":
			return { formErrors: ["Credenciais inválidas"] };
		case "user_not_confirmed":
			return { formErrors: ["Usuário não confirmado"] };
		case "user_not_found":
			return { formErrors: ["Usuário não encontrado"] };
		case "user_already_exists":
			return { fieldErrors: { email: ["E-mail já cadastrado"] } };
		case "invalid_password_requirements":
			return { formErrors: ["A senha não cumpre os requisitos"] };
		default:
			return { formErrors: ["Erro desconhecido"] };
	}
}
