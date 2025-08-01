import { cognitoGetUserInfo } from "@/server/clients/cognito";
import { deleteCookie, setCookie } from "@/server/clients/cookies";
import { cookies } from "next/headers";

export const getAuthenticatedUserData = async () => {
	const accessToken = await getAccessToken();
	const idToken = await getIdToken();

	if (accessToken === undefined || idToken === undefined) {
		return undefined;
	}

	return await cognitoGetUserInfo(accessToken, idToken);
};

export async function setAuthenticatedUserTokens(
	refreshToken: string,
	accessToken: string,
	idToken: string,
	expiresIn: number
) {
	const store = await cookies();

	console.log("Setting user tokens in cookies");

	const userData = await cognitoGetUserInfo(accessToken, idToken);

	console.log("User data:", userData);

	setCookie(store, "refreshToken", refreshToken, "/refresh");
	setCookie(store, "userId", userData.id, "/refresh");

	console.log("Setting access and id tokens in cookies");

	setCookie(store, "accessToken", accessToken, undefined, expiresIn);
	setCookie(store, "idToken", idToken, undefined, expiresIn);
}

export async function setRefreshedUserToken(
	accessToken: string,
	idToken: string,
	expiresIn: number
) {
	const store = await cookies();
	setCookie(store, "accessToken", accessToken, undefined, expiresIn);
	setCookie(store, "idToken", idToken, undefined, expiresIn);
}

export async function getAccessToken() {
	const store = await cookies();
	return store.get("accessToken")?.value;
}

export async function getIdToken() {
	const store = await cookies();
	return store.get("idToken")?.value;
}

export async function getRefreshTokenData() {
	const store = await cookies();

	return {
		refreshToken: store.get("refreshToken")?.value,
		userId: store.get("userId")?.value,
	};
}

export async function clearUserSession() {
	const store = await cookies();

	deleteCookie(store, "refreshToken", "/refresh");
	deleteCookie(store, "userId", "/refresh");

	deleteCookie(store, "accessToken");
	deleteCookie(store, "idToken");
}
