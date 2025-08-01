"use server";

import { redirect } from "next/navigation";
import { cognitoLogout } from "@/server/clients/cognito";
import { clearUserSession, getAccessToken } from "@/server/auth/session";

export async function logout() {
	const accessToken = await getAccessToken();

	if (accessToken === undefined) {
		await clearUserSession();
		redirect("/");
	}

	try {
		await cognitoLogout(accessToken);
		await clearUserSession();
	}
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
	catch (error) {
		await clearUserSession();
	}

	redirect("/");
}
