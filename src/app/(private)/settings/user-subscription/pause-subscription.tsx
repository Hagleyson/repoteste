"use client";

import { useState, useTransition } from "react";
import { FaCirclePause } from "react-icons/fa6";
import { MdSettings } from "react-icons/md";

interface PauseSubscriptionProps {
	subscriptionId: string;
}

export default function PauseSubscription({
	subscriptionId,
}: PauseSubscriptionProps) {
	const [pending, startTransition] = useTransition();
	const [isPaused, setIsPaused] = useState(false);

	const handlePause = () => {
		startTransition(async () => {
			// Função de pausar removida, não faz nada agora
			setIsPaused(true);
		});
	};

	if (isPaused) {
		(
			document.getElementById(
				"pause-subscription-modal"
			) as HTMLDialogElement
		)?.close();
	}

	return (
		<>
			<button className="btn btn-ghost btn-circle btn-xs">
				<MdSettings className="size-4" />
			</button>

			<ul
				tabIndex={0}
				className="dropdown-content menu rounded-box z-[1] w-52 p-2 shadow bg-base-200 ml-2"
			>
				<li>
					<button
						className="text-error focus:text-error"
						onClick={() =>
							(
								document.getElementById(
									"pause-subscription-modal"
								) as HTMLDialogElement
							)?.showModal()
						}
					>
						<FaCirclePause className="size-4" />
						Pausar assinatura
					</button>
				</li>
			</ul>

			<dialog
				id="pause-subscription-modal"
				className="modal modal-bottom sm:modal-middle"
			>
				<div className="modal-box">
					<h3 className="font-bold text-lg">Pausar assinatura</h3>
					<div className="flex flex-col gap-0">
						<p className="py-4">
							Você tem certeza que deseja pausar sua assinatura?
						</p>
						<p>Você terá até 30 dias para reativá-la.</p>
					</div>
					<div className="flex gap-3 justify-end">
						<button
							onClick={() =>
								(
									document.getElementById(
										"pause-subscription-modal"
									) as HTMLDialogElement
								).close()
							}
							className="btn btn-ghost"
						>
							Cancelar
						</button>
						<button
							className={`btn btn-error btn-outline ${pending && "disabled"}`}
							onClick={handlePause}
						>
							{pending && (
								<span className="loading loading-spinner"></span>
							)}
							Pausar
						</button>
					</div>
				</div>
			</dialog>
		</>
	);
}
