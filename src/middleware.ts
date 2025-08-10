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
	console.log(
		`🔍 [MIDDLEWARE] Processando rota: ${request.nextUrl.pathname}`
	);

	// 1. Verificação inicial de tokens
	const accessToken = request.cookies.get("accessToken")?.value;
	const idToken = request.cookies.get("idToken")?.value;

	console.log(`🔑 [MIDDLEWARE] Tokens encontrados:`, {
		accessToken: !!accessToken,
		idToken: !!idToken,
	});

	if (!accessToken || !idToken) {
		console.log(
			`⚠️ [MIDDLEWARE] Tokens não encontrados, passando para próxima etapa`
		);
		return NextResponse.next();
	}

	try {
		console.log(`👤 [MIDDLEWARE] Obtendo dados do usuário...`);

		// 2. Obtenção dos dados do usuário
		const userData = await cognitoGetUserInfo(accessToken, idToken);
		console.log(`✅ [MIDDLEWARE] Dados do usuário obtidos:`, {
			id: userData.id,
			email: userData.email,
			name: userData.name,
		});

		const hasAccess = await cognitoGetUserAccess(userData.email);
		console.log(`🔓 [MIDDLEWARE] Acesso verificado:`, hasAccess);

		// 3. Controle de rotas
		const pathname = request.nextUrl.pathname;

		if (
			premiumRoutes.some((route) => pathname.startsWith(route)) &&
			!hasAccess
		) {
			console.log(
				`🚫 [MIDDLEWARE] Acesso negado para rota premium, redirecionando para /subscriptions`
			);
			return NextResponse.redirect(
				new URL("/subscriptions", request.url)
			);
		}

		if (
			subscriptionRoutes.some((route) => pathname.startsWith(route)) &&
			hasAccess
		) {
			console.log(
				`🔄 [MIDDLEWARE] Usuário com acesso, redirecionando para /chat`
			);
			return NextResponse.redirect(new URL("/chat", request.url));
		}

		// 4. Configuração dos headers
		console.log(
			`🔧 [MIDDLEWARE] Configurando headers para usuário:`,
			userData.id
		);

		const newHeaders = new Headers(request.headers);
		newHeaders.set("x-user-id", userData.id);
		newHeaders.set("x-user-email", userData.email);
		newHeaders.set("x-user-name", userData.name);
		newHeaders.set("x-user-has-access", String(hasAccess));

		console.log(`✅ [MIDDLEWARE] Headers configurados com sucesso`);

		return NextResponse.next({
			request: {
				headers: newHeaders,
			},
		});
	} catch (error) {
		console.error("💥 [MIDDLEWARE] Erro crítico:", error);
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

