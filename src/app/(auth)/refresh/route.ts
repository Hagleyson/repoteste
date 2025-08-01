import {
	clearUserSession,
	getRefreshTokenData,
	setRefreshedUserToken,
} from "@/server/auth/session";
import { cognitoRefreshToken } from "@/server/clients/cognito";
import { redirect } from "next/navigation";

export async function GET(request: Request) {
	const refreshTokenData = await getRefreshTokenData();

	if (!refreshTokenData.refreshToken || !refreshTokenData.userId) {
		return redirect("/");
	}

	try {
		const tokens = await cognitoRefreshToken(refreshTokenData.refreshToken, refreshTokenData.userId);
		await setRefreshedUserToken(tokens.accessToken, tokens.idToken, tokens.expiresIn);
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
	} catch (error) {
		await clearUserSession();
		return redirect("/");
	}

	const url = new URL(request.url);
	const nextUrl = url.searchParams.get("nextUrl");
	redirect(nextUrl || "/");
}
