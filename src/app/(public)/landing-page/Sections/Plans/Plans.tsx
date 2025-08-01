import { kiwifyGetProductPlans } from "@/server/clients/kiwify";
import Image from "next/image";
import { Suspense } from "react";	
import { Plans } from "./_lib/components";

export default async function PlansSection() {
	const subscriptionInfo = await kiwifyGetProductPlans();

	const isOnePlan = subscriptionInfo.length === 1;

	return (
		<section className="w-full min-h-[80vh] flex bg-cGray">
			<div
				className={`container flex-1 mx-auto p-10 sm:px-10 lg:px-0 flex flex-col ${isOnePlan ? "md:flex-row" : ""} gap-20 justify-center items-center`}
			>
				<div
					className={`${isOnePlan ? "max-w-sm" : "w-full"} flex flex-col items-center justify-center`}
				>
					<div className="flex flex-col gap-4">
						<h2 className="text-3xl font-medium text-white">
							Metodo Alfa está aqui para ser seu{" "}
							<span className="font-bold">parceiro</span>
						</h2>
						<p className="text-xl font-medium text-white">
							Você está pronto para embarcar nesta{" "}
							<span className="font-bold">jornada</span> com a
							gente?
						</p>
					</div>
					<Image
						src="/LP/rocket.svg"
						alt="Plans"
						width={500}
						height={400}
					/>
				</div>
				<div className="basis-2/5 h-full w-full">
					<Suspense>
						<Plans subscriptionInfo={{ plans: subscriptionInfo }} />
					</Suspense>
				</div>
			</div>
		</section>
	);
}
