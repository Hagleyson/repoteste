"use client";

import React, { useState, useTransition } from "react";

interface ResumeSubscriptionProps {
	subscriptionId: string;
}

export default function ResumeSubscription ({ subscriptionId }: ResumeSubscriptionProps) {
	const [pending, startTransition] = useTransition();
	const [isResumed, setIsResumed] = useState(false);

	const handleResume = () => {
		startTransition(async () => {
			// Função de retomar removida, não faz nada agora
			setIsResumed(true);
		});
	};

	if (isResumed) {
		(
			document.getElementById(
				"resume-subscription-modal"
			) as HTMLDialogElement
		)?.close();
	}

	return (
		<>
			<button className="btn btn-ghost btn-circle btn-xs">
				{/* Ícone ou texto para retomar */}
				Retomar
			</button>

			<ul
				tabIndex={0}
				className="dropdown-content menu rounded-box z-[1] w-52 p-2 shadow bg-base-200 ml-2"
			>
				<li>
					<button
						className="text-success focus:text-success"
						onClick={() =>
							(
								document.getElementById(
									"resume-subscription-modal"
								) as HTMLDialogElement
							)?.showModal()
						}
					>
						Retomar assinatura
					</button>
				</li>
			</ul>

			<dialog
				id="resume-subscription-modal"
				className="modal modal-bottom sm:modal-middle"
			>
				<div className="modal-box">
					<h3 className="font-bold text-lg">Retomar assinatura</h3>
					<div className="flex flex-col gap-0">
						<p className="py-4">
							Você tem certeza que deseja retomar sua assinatura?
						</p>
					</div>
					<div className="flex gap-3 justify-end">
						<button
							onClick={() =>
								(
									document.getElementById(
										"resume-subscription-modal"
									) as HTMLDialogElement
								).close()
							}
							className="btn btn-ghost"
						>
							Cancelar
						</button>
						<button
							className={`btn btn-success btn-outline ${pending && "disabled"}`}
							onClick={handleResume}
						>
							{pending && (
								<span className="loading loading-spinner"></span>
							)}
							Retomar
						</button>
					</div>
				</div>
			</dialog>
		</>
	);
}
