"use client";

import React, { useActionState } from "react";
import Form from "@/app/(auth)/_lib/components/form";
import confirmAccount from "@/app/(auth)/_lib/actions/confirm-account";
import FormSubmit from "@/app/(auth)/_lib/components/form-submit";
import FormInput from "@/app/(auth)/_lib/components/form-input";

interface ConfirmFormProps {
    email: string;
}

export default function ConfirmForm({ email }: ConfirmFormProps) {
    const [state, formAction] = useActionState(confirmAccount, undefined);

    const actionFormErrorDetails = state?.errors?.formErrors;

    return (
        <Form header={"Confirme sua conta"}
              subheader={"Você recebeu um e-mail com seu código de confirmação. Verifique também a caixa de spam"}
              formAction={formAction} formErrors={actionFormErrorDetails}>

            <FormInput type={"email"} name={"email"}
                       defaultValue={email} placeholder={"Digite seu e-mail"} readOnly={true} />

            <FormInput type={"text"} name={"confirmationCode"} placeholder={"Digite seu código"}/>

            <FormSubmit text={"Confirmar"} />
        </Form>);
}
