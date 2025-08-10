import React, { ReactNode } from "react";
import Link from "next/link";

export default async function SettingsLayout({
	children,
}: {
	children: ReactNode;
}) {
	return (
		<div className="container max-w-screen min-h-screen mx-auto px-5 py-10 sm:px-10 lg:px-20 flex flex-col gap-10">
			<div className="flex flex-col sm:flex-row gap-5 justify-between item-start sm:items-center">
				<div className="flex gap-5">
					<h1 className="text-2xl font-bold">Configurações</h1>
				</div>
				<Link
					href={"/chat"}
					className={`btn btn-info bg-purple-900 border-purple-900 hover:bg-purple-700 hover:border-purple-700 text-[#A6ADBB]`}
				>
					Acessar Metodo Alfa IA
				</Link>
			</div>
			{children}
			<dialog
				id="pause-subscription-modal"
				className="modal modal-bottom sm:modal-middle"
			>
				<div className="modal-box">
					<h3 className="font-bold text-lg">Hello!</h3>
					<p className="py-4">
						Press ESC key or click the button below to close
					</p>
					<div className="modal-action">
						<form method="dialog">
							<button className="btn">Close</button>
						</form>
					</div>
				</div>
			</dialog>
		</div>
	);
}

