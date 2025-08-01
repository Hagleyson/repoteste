"use client";

import Link from "next/link";
import React from "react";
import { FaCheck } from "react-icons/fa6";

function UpsideTopic({ topic }: { topic: string }) {
    return (
        <li className="flex gap-2 justify-start">
            <FaCheck className="text-cBlue size-4 mt-1 flex-shrink-0" />
            <span className="text-md">{topic}</span>
        </li>
    );
}

interface SubscriptionData {
    plans: any[];
}

interface PlanCardProps {
    plan: any;
}

function PlanCard({ plan }: PlanCardProps) {
    return (
        <div className="bg-base-200 rounded-xl p-5 flex flex-col gap-4 max-sm:carousel-item w-[85vw] md:max-w-sm">
            <h3 className="text-2xl font-bold">{plan.name}</h3>

            <span className="text-3xl font-medium flex gap-1 items-end">
                {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: plan.currency,
                }).format(plan.amount)}

				<span className="text-lg font-medium"></span>
            </span>

            <span className="text-lg">
                {plan.metadata?.subtitle}
            </span>

            <Link href={`/sign-up`} className="btn btn-info btn-block">
                Assinar
            </Link>

            <div className="flex flex-col gap-2">
                {
                    plan.metadata?.upsides?.map((topic: string) => (
                        <UpsideTopic key={topic} topic={topic} />
                    ))
                }
            </div>
        </div>
    );
}

interface PlansProps {
    subscriptionInfo: SubscriptionData;
}

export function Plans({ subscriptionInfo }: PlansProps) {
    return (
        <div className="flex gap-10 flex-col lg:flex-row justify-center max-lg:items-center">
            {subscriptionInfo?.plans.map((plan) => (
                <PlanCard
                    key={plan.id}
                    plan={plan}
                />
            ))}
        </div>
    );
}
