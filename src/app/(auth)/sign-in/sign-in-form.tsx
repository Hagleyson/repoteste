"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { signIn } from "@/app/(auth)/_lib/actions/sign-in";
import Form from "@/app/(auth)/_lib/components/form";
import FormInput from "@/app/(auth)/_lib/components/form-input";
import FormSubmit from "@/app/(auth)/_lib/components/form-submit";

export default function SignInForm() {
	const [state, formAction] = useActionState(signIn, undefined);

	const emailDefaultValue = state?.payload?.email;

	const formErrors = state?.errors?.formErrors;
	const emailFieldErrors = state?.errors?.fieldErrors?.email;
	const passwordFieldErrors = state?.errors?.fieldErrors?.password;

	return (
		<Form header={"Faça seu login"} formAction={formAction} formErrors={formErrors}>
			<FormInput
				type={"email"} name={"email"}
				placeholder={"Digite seu e-mail"}
				defaultValue={emailDefaultValue}
				errors={emailFieldErrors} />

			<div className="w-full flex flex-col gap-2">
				<FormInput type={"password"} name={"password"}
						   placeholder={"Digite sua senha"}
						   errors={passwordFieldErrors} />

				<Link href="/forgot-password"
					  className="text-sm self-end link link-hover">Esqueceu sua
					senha?</Link>
			</div>

			<FormSubmit text={"Entrar"} />
		</Form>
	);
}
