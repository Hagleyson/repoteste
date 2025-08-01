import "server-only";

import {
	ReadonlyRequestCookies
} from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

type CookieType = "refreshToken" | "accessToken" | "idToken" | "userId" | "lastChatMessageCount";

export function setCookie(store: ReadonlyRequestCookies, type: CookieType, value: string, path?: string, expiresIn?: number) {
	const options: ResponseCookie = {
		secure: true,
		path: path || "/",
		name: type,
		value: value,
		sameSite: "lax",
		httpOnly: true,
	}

	if (expiresIn) {
		const now = new Date();
		now.setSeconds(now.getSeconds() + expiresIn);
		options.expires = now;
	}

	store.set(options);
}

export function getCookie(store: ReadonlyRequestCookies, type: CookieType) {
	return store.get(type);
}

export function deleteCookie(store: ReadonlyRequestCookies, type: CookieType, path?: string) {
	store.delete({
		name: type,
		path: path || "/",
	});
}
