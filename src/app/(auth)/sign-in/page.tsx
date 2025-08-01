import React from "react";

import Link from "next/link";
import SignInForm from "@/app/(auth)/sign-in/sign-in-form";
import Footer from "@/app/(public)/landing-page/_components/Footer";

export default function SignInPage() {
	return (
		<>
			<SignInForm />

			<div className="flex items-center">
				<span className="text-sm">Ainda não tem uma conta?</span>
				<Link href="/sign-up" className="text-sm btn btn-link"> Crie uma
					agora!</Link>
			</div>
			<Footer logo={false} />
		</>
	);
}
