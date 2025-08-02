import React from "react";

import SignInForm from "@/app/(auth)/sign-in/sign-in-form";
import Footer from "@/app/(public)/landing-page/_components/Footer";

export default function SignInPage() {
	return (
		<>
			<SignInForm />

			<Footer logo={false} />
		</>
	);
}

