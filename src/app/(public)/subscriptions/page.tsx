"use client";

import React, { useActionState } from "react";
import Form from "@/app/(auth)/_lib/components/form";
import FormInput from "@/app/(auth)/_lib/components/form-input";
import FormSubmit from "@/app/(auth)/_lib/components/form-submit";
import verifyPayment from "@/app/(auth)/_lib/actions/verify-payment";

export default function SubscriptionsPage() {
	const [state, formAction] = useActionState(verifyPayment, undefined);
	console.log("state", state);

	return (
		<div className="flex flex-col gap-10 min-h-[100dvh] items-center justify-center px-5 md:px-10 py-10 bg-gradient-to-b from-purple-900 to-purple-800 text-purple-100">
			<div className="flex flex-col gap-2">
				<Form
					header="Para continuar, por favor, digite seu e-mail!"
					formAction={formAction}
				>
					<FormInput
						type="email"
						name="email"
						placeholder="Digite seu e-mail"
					/>
					<FormSubmit text="Verificar" />
				</Form>
			</div>
		</div>
	);
}

