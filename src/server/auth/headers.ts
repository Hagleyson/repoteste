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
	return {
		id: headers.get(USER_ID_HEADER)!,
		email: headers.get(USER_EMAIL_HEADER)!,
		name: headers.get(USER_NAME_HEADER)!,
		hasAccess: headers.get(USER_HAS_ACCESS_HEADER)!,
	};
}

