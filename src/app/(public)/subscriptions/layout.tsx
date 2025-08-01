import { redirect } from "next/navigation";
import { ReactNode } from "react";
import {
	getSubscriptionActiveFromHeaders
} from "@/server/headers/user-subscription";
import { headers } from "next/headers";

export default async function SubscriptionsLayout({
													  children,
												  }: {
	children: ReactNode;
}) {
	const internalHeaders = await headers();
	const isSubscriptionActive = getSubscriptionActiveFromHeaders(internalHeaders);

	if (isSubscriptionActive) {
		redirect("/chat");
	}

	return children
}
