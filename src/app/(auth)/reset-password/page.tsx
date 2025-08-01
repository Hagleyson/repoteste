import React from "react";
import ResetPasswordForm from "@/app/(auth)/reset-password/reset-password-form";

export default async function ResetPasswordPage({
											  searchParams,
										  }: {
	searchParams: Promise<{ email: string }>
}) {
	const params = await searchParams;
	const email = params.email as string;

	return <ResetPasswordForm email={email}/>
}
