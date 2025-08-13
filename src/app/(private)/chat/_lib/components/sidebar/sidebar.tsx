"use server";

import SidebarChats from "@/app/(private)/chat/_lib/components/sidebar/sidebar-list";
import { getAuthenticatedUserDataFromHeaders } from "@/server/auth/headers";
import { headers } from "next/headers";
import Image from "next/image";
import { Suspense } from "react";
import { IoIosClose } from "react-icons/io";
import AssistantList from "./assistant-list";

function SidebarChatsLoading() {
	return (
		<>
			<h3 className="text-base-content text-center">Carregando...</h3>
		</>
	);
}

export default async function Sidebar() {
	try {
		const internalHeaders = await headers();
		const userId = getAuthenticatedUserDataFromHeaders(internalHeaders).id;
		console.log("🔍 userId:", userId);

		return (
			<nav className="bg-purple-900 flex flex-col menu text-base-content h-screen w-80 p-4 overflow-hidden">
				<div className="flex flex-col flex-1 size-full">
					<ul className="flex gap-4 items-center">
						<li className="w-full flex items-center">
							<Image
								src="/Logos/Logo.png"
								alt="MessagesList"
								width={130}
								height={30}
								className="object-cover"
							/>
						</li>
						<li>
							<label
								htmlFor="sidebar"
								className="drawer-button md:hidden"
							>
								<IoIosClose className="size-7" />
							</label>
						</li>
					</ul>

					<div className="divider"></div>

					<ul className="flex flex-col gap-2">
						<li>
							<a
								href="https://theresanaiforthat.com/"
								target="_blank"
								rel="noopener noreferrer"
								className="flex gap-2 text-base items-center px-4 py-2"
							>
								🛠️ Ferramentas
							</a>
						</li>

						<div className="w-full flex flex-col gap-2">
							<p className="text-base text-gray-200">Agentes</p>
							<AssistantList />
						</div>
					</ul>

					<div className="divider"></div>

					<ul className="overflow-y-auto">
						<Suspense fallback={<SidebarChatsLoading />}>
							<SidebarChats userId={userId} />
						</Suspense>
					</ul>
				</div>
			</nav>
		);
	} catch (error) {
		console.error("❌ [SIDEBAR] Erro ao carregar sidebar:", error);

		// Fallback: sidebar sem lista de conversas
		return (
			<nav className="bg-purple-900 flex flex-col menu text-base-content h-screen w-80 p-4 overflow-hidden">
				<div className="flex flex-col flex-1 size-full">
					<ul className="flex gap-4 items-center">
						<li className="w-full flex items-center">
							<Image
								src="/Logos/Logo.png"
								alt="MessagesList"
								width={130}
								height={30}
								className="object-cover"
							/>
						</li>
						<li>
							<label
								htmlFor="sidebar"
								className="drawer-button md:hidden"
							>
								<IoIosClose className="size-7" />
							</label>
						</li>
					</ul>

					<div className="divider"></div>

					<ul className="flex flex-col gap-2">
						<li>
							<a
								href="https://theresanaiforthat.com/"
								target="_blank"
								rel="noopener noreferrer"
								className="flex gap-2 text-base items-center px-4 py-2"
							>
								🛠️ Ferramentas
							</a>
						</li>

						<div className="w-full flex flex-col gap-2">
							<p className="text-base text-gray-200">Agentes</p>
							<AssistantList />
						</div>
					</ul>

					<div className="divider"></div>

					<div className="text-center text-gray-400 p-4">
						<p>Carregando conversas...</p>
					</div>
				</div>
			</nav>
		);
	}
}

