import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
	cognitoGetUserAccess,
	cognitoGetUserInfo,
} from "@/server/clients/cognito";

// Configurações de rotas
const premiumRoutes = ["/chat"];
const subscriptionRoutes = ["/subscriptions"];

export async function middleware(request: NextRequest) {
	// 1. Verificação inicial de tokens
	const accessToken = request.cookies.get("accessToken")?.value;
	const idToken = request.cookies.get("idToken")?.value;

	if (!accessToken || !idToken) {
		return NextResponse.redirect(new URL("/login", request.url));
	}

	try {
		// 2. Obtenção dos dados do usuário
		const userData = await cognitoGetUserInfo(accessToken, idToken);
		const hasAccess = await cognitoGetUserAccess(userData.email);

		// 3. Controle de rotas
		const pathname = request.nextUrl.pathname;

		if (
			premiumRoutes.some((route) => pathname.startsWith(route)) &&
			!hasAccess
		) {
			return NextResponse.redirect(
				new URL("/subscriptions", request.url)
			);
		}

		if (
			subscriptionRoutes.some((route) => pathname.startsWith(route)) &&
			hasAccess
		) {
			return NextResponse.redirect(new URL("/chat", request.url));
		}

		// 4. SOLUÇÃO DEFINITIVA - Duas abordagens em paralelo:

		// Abordagem 1: Usando cookies (garantido que funciona)
		const response = NextResponse.next();
		response.cookies.set("x-user-id", userData.id);
		response.cookies.set("x-user-email", userData.email);
		response.cookies.set("x-user-name", userData.name);
		response.cookies.set("x-user-has-access", String(hasAccess));

		// Abordagem 2: Headers tradicional (para compatibilidade)
		const newHeaders = new Headers(request.headers);
		newHeaders.set("x-user-id", userData.id);
		newHeaders.set("x-user-email", userData.email);
		newHeaders.set("x-user-name", userData.name);
		newHeaders.set("x-user-has-access", String(hasAccess));

		return NextResponse.next({
			request: {
				headers: newHeaders,
			},
			headers: {
				"x-user-id": userData.id,
				"x-user-email": userData.email,
				"x-user-name": userData.name,
				"x-user-has-access": String(hasAccess),
			},
		});
	} catch (error) {
		console.error("Middleware error:", error);
		return NextResponse.redirect(new URL("/login", request.url));
	}
}

export const config = {
	matcher: [
		"/chat/:path*",
		"/subscriptions/:path*",
		"/dashboard/:path*",
		"/profile/:path*",
		"/settings/:path*",
	],
};
