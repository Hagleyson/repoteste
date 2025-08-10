"use server";

import Link from "next/link";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import { BiSupport } from "react-icons/bi";
import { IoCard, IoLogOutOutline } from "react-icons/io5";
import { logout } from "../actions";
import { headers } from "next/headers";
import { getAuthenticatedUserDataFromHeaders } from "@/server/auth/headers";

export default async function SettingsPage() {
	const internalHeaders = await headers();
	const userId = getAuthenticatedUserDataFromHeaders(internalHeaders);

	return (
		<div className="flex flex-col gap-5 w-full md:w-1/2">
			<h1 className="text-xl">
				Olá, <span className="font-medium">{userId.name}</span>
			</h1>
			<div className="join join-vertical ">
				<Link
					href="https://wa.me/5551997760077"
					target="_blank"
					className="btn join-item flex items-center justify-between px-10  bg-purple-900 border-purple-800 hover:bg-purple-700 hover:border-purple-700"
				>
					<div className="flex items-center gap-5">
						<BiSupport className="size-5" />
						<p className="text-base">Suporte</p>
					</div>
					<MdOutlineKeyboardArrowRight className="size-5" />
				</Link>

				<Link
					href="/settings/user-subscription"
					className="btn join-item flex items-center justify-between px-10 bg-purple-900 border-purple-800 hover:bg-purple-700 hover:border-purple-700"
				>
					<div className="flex items-center gap-5">
						<IoCard className="size-5" />
						<p className="text-base">Assinaturas</p>
					</div>
					<MdOutlineKeyboardArrowRight className="size-5" />
				</Link>
			</div>
			<button
				onClick={logout}
				className="btn join-item flex items-center justify-between px-10 bg-purple-900 border-purple-800 hover:bg-purple-700 hover:border-purple-700"
			>
				<div className="flex items-center gap-5">
					<IoLogOutOutline className="size-5" />
					<p className="text-base">Sair</p>
				</div>
				<MdOutlineKeyboardArrowRight className="size-5" />
			</button>
		</div>
	);
}

