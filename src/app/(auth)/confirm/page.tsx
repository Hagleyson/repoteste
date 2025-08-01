"use server";

import React from "react";

import ConfirmForm from "@/app/(auth)/confirm/confirm-form";

export default async function ConfirmPage({
                                              searchParams,
                                          }: {
    searchParams: Promise<{ email: string }>
}) {
    const params = await searchParams;
    const email = params.email;

    return <ConfirmForm email={email} />;
}
