"use server";

import Link from "next/link";
import { FaArrowCircleLeft } from "react-icons/fa";
import SubscriptionCard
	from "@/app/(private)/settings/user-subscription/subscription-card";

export default async function SubscriptionsPage() {
	return (
		<div className="flex flex-col gap-5">
			<div className="flex gap-1 items-center">
				<Link href="/settings" className="btn btn-ghost">
					<FaArrowCircleLeft className="size-6" />
				</Link>
				<h1 className="text-xl font-bold">Plano Atual</h1>
			</div>

			<SubscriptionCard />
		</div>
	);
}
