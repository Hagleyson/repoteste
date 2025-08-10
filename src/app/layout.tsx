import React from "react";
import "./globals.css";

// Adicionar isso antes do export default
// Suprimir erros de hidratação durante o desenvolvimento
const useSupressHydrationWarning = process.env.NODE_ENV === "development";

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	// Adicionar isso dentro do componente se não existir
	if (useSupressHydrationWarning) {
		// Suprimir avisos de hidratação
		const originalConsoleError = console.error;
		console.error = (...args) => {
			if (
				args[0]?.includes?.("Warning: Text content did not match") ||
				args[0]?.includes?.("Warning: Expected server HTML")
			) {
				return;
			}
			originalConsoleError(...args);
		};
	}

	return (
		<html lang="pt-br" data-theme="dark" className="h-full">
			<head>
				<meta charSet="utf-8" />
				<meta name="robots" content="index, follow" />
				<meta
					name="description"
					content="Catalizadores IA - Simplifique o cálculo para comprar carros em leilão com inteligência artificial!"
				/>
				<meta
					name="keywords"
					content="IA, Inteligência Artificial, leilão, carro, carros-endividados, compra"
				/>
				<meta
					name="viewport"
					content="width=device-width, initial-scale=1.0"
				/>

				<link rel="icon" href="/Icons/favicon.ico" sizes="any" />

				<link
					rel="apple-touch-icon"
					href="/Icons/apple-touch-icon.png"
				/>
				<link rel="manifest" href="/Icons/site.webmanifest" />

				<title>Metodo Alfa IA</title>
			</head>
			<body
				className={`antialiased bg-gradient-to-br from-purple-800 to-purple-900 h-full`}
			>
				{children}
			</body>
		</html>
	);
}

