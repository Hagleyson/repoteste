"use client";
import React from "react";
import Link from "next/link";
import SignUpForm from "@/app/(auth)/sign-up/sign-up-form";
import Footer from "@/app/(public)/landing-page/_components/Footer";
import { useSearchParams } from "next/navigation";

export default function SignUpPage() {
	const searchParams = useSearchParams();
	const emailFromParams = searchParams.get("email");

	return (
		<div className="mt-[2rem] flex items-center flex-col justify-center h-screen ">
			<SignUpForm emailFromParams={emailFromParams} />

			<div className="flex items-center w-full">
				<span className="text-sm">Já tem cadastro?</span>
				<Link href="/sign-in" className="text-sm btn btn-link">
					{" "}
					Entrar!
				</Link>
			</div>
			<Footer logo={false} />
		</div>
	);
}

