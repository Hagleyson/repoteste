"use client";

import React, { useActionState } from "react";
import { useRouter } from "next/navigation";
import Form from "@/app/(auth)/_lib/components/form";
import signUp from "@/app/(auth)/_lib/actions/sign-up";
import FormInput from "@/app/(auth)/_lib/components/form-input";
import FormSubmit from "@/app/(auth)/_lib/components/form-submit";

export default function SignUpForm({
	emailFromParams,
}: {
	emailFromParams: string | null;
}) {
	const router = useRouter();
	const [state, formAction] = useActionState(signUp, undefined);

	// Se houver redirecionamento, navegar para a página
	React.useEffect(() => {
		if (state?.redirectTo) {
			router.replace(state.redirectTo);
		}
	}, [state?.redirectTo, router, emailFromParams, formAction]);

	const nameDefaultValue = state?.payload?.name;
	const emailDefaultValue = emailFromParams || state?.payload?.email;
	const phoneDefaultValue = state?.payload?.phone;

	const formErrors = state?.errors?.formErrors;
	const nameFieldErrors = state?.errors?.fieldErrors?.name;
	const emailFieldErrors = state?.errors?.fieldErrors?.email;
	const phoneFieldErrors = state?.errors?.fieldErrors?.phone;
	const passwordFieldErrors = state?.errors?.fieldErrors?.password;
	const passwordConfirmFieldErrors =
		state?.errors?.fieldErrors?.passwordConfirm;

	return (
		<Form
			header={"Crie uma nova conta"}
			formAction={formAction}
			formErrors={formErrors}
		>
			<div className="flex flex-col w-full items-start space-y-2">
				<span className="text-sm font-bold">Nome</span>
				<FormInput
					type={"text"}
					name={"name"}
					placeholder={"Digite seu nome"}
					defaultValue={nameDefaultValue}
					errors={nameFieldErrors}
				/>
			</div>
			<div className="flex flex-col w-full items-start space-y-2">
				<span className="text-sm font-bold">E-mail</span>
				<FormInput
					type={"email"}
					name={"email"}
					placeholder={"Digite seu e-mail"}
					defaultValue={emailDefaultValue}
					errors={emailFieldErrors}
				/>
			</div>
			<div className="flex flex-col w-full items-start space-y-2">
				<span className="text-sm font-bold">Telefone</span>
				<FormInput
					type={"tel"}
					name={"phone"}
					placeholder={"Digite seu telefone"}
					defaultValue={phoneDefaultValue}
					errors={phoneFieldErrors}
				/>
			</div>
			<div className="flex flex-col w-full items-start space-y-2">
				<span className="text-sm font-bold">Senha</span>
				<FormInput
					type={"password"}
					name={"password"}
					placeholder={"Digite sua senha"}
					errors={passwordFieldErrors}
				/>
				<FormInput
					type={"password"}
					name={"passwordConfirm"}
					placeholder={"Confirme sua senha"}
					errors={passwordConfirmFieldErrors}
				/>
				<span className="text-sm font-base">
					A senha deve ter pelo menos 8 caracteres, incluindo pelo
					menos uma letra maiúscula, uma letra minúscula e um número.
					<br />
				</span>
			</div>
			<FormSubmit text={"Cadastrar"} />
		</Form>
	);
}

