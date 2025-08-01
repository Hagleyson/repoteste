"use client";

import { useActionState } from "react";
import Image from "next/image";
import Form from "@/app/(auth)/_lib/components/form";
import FormInput from "@/app/(auth)/_lib/components/form-input";
import FormSubmit from "@/app/(auth)/_lib/components/form-submit";
import {
	startPasswordRecovery
} from "@/app/(auth)/_lib/actions/start-password-recovery";

export default function ForgotPasswordForm() {
	const [state, formAction] = useActionState(
		startPasswordRecovery,
		undefined
	);

	const formErrors = state?.errors?.formErrors;

	return (
		<Form header={"Esqueci minha senha"} formAction={formAction} formErrors={formErrors}>

			<div className="w-full flex flex-col items-center">
				<Image
					src="/forgot-password/resetPassword.svg"
					alt="Logo"
					width={200}
					height={0}
				/>
				<p className="text-base text-center font-bold">
					Digite seu e-mail para receber um código de redefinição de
					senha
				</p>
			</div>

			<div className="w-full">
				<FormInput
					name={"email"}
					type={"email"}
					placeholder={"Digite seu e-mail"}
				/>
			</div>

			<FormSubmit text={"Enviar link"}/>
		</Form>
	);
}
