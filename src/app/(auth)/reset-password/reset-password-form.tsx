"use client";

import { useActionState } from "react";
import {
	confirmPasswordRecovery,
} from "@/app/(auth)/_lib/actions/reset-password";
import Form from "@/app/(auth)/_lib/components/form";
import FormInput from "@/app/(auth)/_lib/components/form-input";
import FormSubmit from "@/app/(auth)/_lib/components/form-submit";

interface ResetPasswordFormProps {
	email: string;
}

export default function ResetPasswordForm({email}: ResetPasswordFormProps) {
	const [state, formAction] = useActionState(
		confirmPasswordRecovery,
		undefined,
	);

	const formErrors = state?.errors?.formErrors;

	return (
		<Form header={"Redefinir senha"} formAction={formAction}
			  formErrors={formErrors}
			  subheader={"Você recebeu um e-mail com seu código de confirmação. Verifique também a caixa de spam."}>

			<FormInput
				name="email"
				type="email"
				placeholder={"Digite seu e-mail"}
				defaultValue={email}
				readOnly={true}
			/>

			<FormInput
				name="confirmationCode"
				type="text"
				autocomplete="one-time-code"
				placeholder={"Digite seu código"}
			/>

			<FormInput
				name="password"
				type="password"
				placeholder={"Nova senha"}
			/>

			<FormInput
				name="passwordConfirm"
				type="password"
				placeholder={"Confirmar nova senha"}
			/>

			<FormSubmit text={"Redefinir senha"} />
		</Form>
	);
}
