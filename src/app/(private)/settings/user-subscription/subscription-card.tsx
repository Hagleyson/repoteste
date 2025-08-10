"use server";

import { getSubscriptionData } from "@/app/(private)/settings/actions";
import PauseSubscription from "@/app/(private)/settings/user-subscription/pause-subscription";
import ResumeSubscription from "@/app/(private)/settings/user-subscription/resume-subscription";
import React from "react";

export default async function SubscriptionCard() {
	const subscriptionData = await getSubscriptionData();

	return (
		<div className="card dropdown sm:dropdown-right bg-purple-900 sm:w-96 shadow-xl">
			<div className="card-body">
				<div className="flex justify-between">
					<h2 className="card-title">{subscriptionData.name}</h2>
					<div className="card-actions justify-end">
						{(subscriptionData.status === "active" ||
							subscriptionData.status === "trialing") &&
							!subscriptionData.cancelAtPeriodEnd && (
								<PauseSubscription
									subscriptionId={subscriptionData.id}
								/>
							)}

						{(subscriptionData.status === "active" ||
							subscriptionData.status === "trialing") &&
							subscriptionData.cancelAtPeriodEnd && (
								<ResumeSubscription
									subscriptionId={subscriptionData.id}
								/>
							)}
					</div>
				</div>

				{subscriptionData.status === "trialing" && (
					<div className="badge badge-accent badge-outline">
						Assinatura de testes
					</div>
				)}

				<span>
					Estado atual:{" "}
					{subscriptionData.cancelAtPeriodEnd ? "Pausada" : "Ativa"}
				</span>

				{subscriptionData.cancelAtPeriodEnd && (
					<span>Expira em: {subscriptionData.cancelAt}</span>
				)}

				{subscriptionData.trialEnd &&
					!subscriptionData.cancelAtPeriodEnd && (
						<span>Expira em: {subscriptionData.trialEnd}</span>
					)}

				<span className="text-3xl font-medium flex gap-1 items-end">
					{new Intl.NumberFormat("pt-BR", {
						style: "currency",
						currency: subscriptionData.currency,
					}).format(subscriptionData.amount)}

					<span className="text-lg font-medium"></span>
				</span>
			</div>
		</div>
	);
}

