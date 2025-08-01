"use server";

import React from "react";
import { headers } from "next/headers";
import { getInvokePathFromHeaders } from "@/server/headers/invoke-path";
import { getAuthenticatedUserData } from "@/server/auth/session";
import { redirect } from "next/navigation";

interface AuthLayoutProps {
	children: React.ReactNode;
}

const publicRoutes = ["/sign-in", "/sign-up", "/confirm"];

export default async function AuthLayoutProps({ children }: AuthLayoutProps) {
	const internalHeaders = await headers();
	const invokePath = getInvokePathFromHeaders(internalHeaders);

	if (publicRoutes.includes(invokePath)) {
		const userData = await getAuthenticatedUserData();

		if (userData !== undefined) {
			return redirect("/chat");
		}
	}

	return (
		<div className="h-[100dvh] flex flex-col justify-center items-center px-5 bg-base-200">
			{children}
		</div>
	);
}
