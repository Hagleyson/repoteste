import { AuthenticatedUserData } from "@/server/clients/cognito";

export const USER_ID_HEADER = "x-user-id";
export const USER_EMAIL_HEADER = "x-user-email";
export const USER_NAME_HEADER = "x-user-name";
export const USER_HAS_ACCESS_HEADER = "x-user-has-access";

export function addAuthenticatedUserHeaders(
	headers: Headers,
	authenticatedUserData: AuthenticatedUserData
) {
	headers.set(USER_ID_HEADER, authenticatedUserData.id);
	headers.set(USER_EMAIL_HEADER, authenticatedUserData.email);
	headers.set(USER_NAME_HEADER, authenticatedUserData.name);
	headers.set(
		USER_HAS_ACCESS_HEADER,
		authenticatedUserData.hasAccess.toString()
	);
	console.log("🔍 Headers adicionados:", { authenticatedUserData });
}

export function getAuthenticatedUserDataFromHeaders(
	headers: Headers
): AuthenticatedUserData {
	const userId = headers.get(USER_ID_HEADER);
	const email = headers.get(USER_EMAIL_HEADER);
	const name = headers.get(USER_NAME_HEADER);
	const hasAccess = headers.get(USER_HAS_ACCESS_HEADER);

	// Validação dos headers
	if (!userId || !email || !name || !hasAccess) {
		console.error("❌ [HEADERS] Headers de autenticação incompletos:", {
			userId: !!userId,
			email: !!email,
			name: !!name,
			hasAccess: !!hasAccess,
		});
		console.error(
			"🔍 [HEADERS] Headers disponíveis:",
			Array.from(headers.entries())
		);
		throw new Error("Headers de autenticação incompletos ou inválidos");
	}

	const userData = {
		id: userId,
		email: email,
		name: name,
		hasAccess: hasAccess === "true",
	};

	console.log("✅ [HEADERS] Dados do usuário extraídos com sucesso:", {
		id: userData.id,
		email: userData.email,
		name: userData.name,
		hasAccess: userData.hasAccess,
	});

	return userData;
}

