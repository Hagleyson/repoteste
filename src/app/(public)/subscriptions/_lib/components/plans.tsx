"use client";

import { redirectToCheckoutSessionUrl } from "@/app/(private)/settings/actions";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { FaCheck } from "react-icons/fa6";

function ActionButton({
	serverAction,
	text,
}: {
	serverAction: (success: boolean) => Promise<boolean>;
	text: string;
}) {
	const router = useRouter();
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [state, formAction, isPending] = useActionState<boolean>(
		serverAction,
		false
	);

	useEffect(() => {
		if (!isPending && state) {
			router.refresh();
		}
	}, [state, isPending, router]);

	return (
		<form>
			<button
				formAction={formAction}
				className={`btn btn-info btn-block drop-shadow-[0px_0px_10px_#37B5FE] disabled:filter-none transition-all`}
				disabled={isPending}
			>
				{isPending && <span className="loading loading-spinner"></span>}
				{text}
			</button>
		</form>
	);
}

function UpsideTopic({ topic }: { topic: string }) {
	return (
		<li className="flex gap-2 justify-start">
			<FaCheck className="text-cBlue size-4 mt-1 flex-shrink-0" />
			<span className="text-md">{topic}</span>
		</li>
	);
}

interface Plan {
	id: string;
	amount: number;
	currency: string;
	metadata?: {
		subtitle?: string;
		upsides?: string[];
	};
}

interface PlanCardProps {
	plan: Plan;
	isCanceled: boolean;
}

function PlanCard({ plan, isCanceled }: PlanCardProps) {
	return (
		<div className="bg-base-200 rounded-xl p-8 flex flex-col gap-6 max-md:carousel-item w-[75vw] md:max-w-sm">
			<h3 className="text-2xl font-bold">{plan.metadata?.subtitle}</h3>

			{isCanceled && (
				<span className="text-3xl font-medium flex gap-1 items-end">
					{new Intl.NumberFormat("pt-BR", {
						style: "currency",
						currency: plan.currency,
					}).format(plan.amount)}
					<span className="text-lg font-medium"></span>
				</span>
			)}

			<div className="flex flex-col gap-3">
				{plan.metadata?.upsides?.map((topic: string) => (
					<UpsideTopic key={topic} topic={topic} />
				))}
			</div>

			<div className={"w-full flex flex-col gap-2"}>
				<ActionButton
					serverAction={async () => {
						await redirectToCheckoutSessionUrl(plan.id);
						return true;
					}}
					text={
						isCanceled
							? "Comprar Metodo alfa IA"
							: "Comprar Metodo alfa IA por "+plan.amount.toLocaleString("pt-BR", {
								style: "currency",
								currency: plan.currency,
							})
					}
				/>
				{/* {!isCanceled && (
					<span className={"text-xs opacity-50 text-center"}>
						Teste gratuito de 30 dias, após dado período, será
						cobrado o valor normal do serviço de R$79,90
					</span>
				)} */}
			</div>
		</div>
	);
}	

interface PlansProps {
	plans: Plan[];
	isCanceled: boolean;
}

export function Plans({ plans, isCanceled }: PlansProps) {
	return (
		<div className="flex gap-0 md:gap-5 md:justify-center w-full max-md:carousel max-md:carousel-center max-md:space-x-5">
			{plans?.map((plan) => (
				<PlanCard key={plan.id} plan={plan} isCanceled={isCanceled} />
			))}
		</div>
	);
}
