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
	const internalHeaders = await headers();
	const userId = getAuthenticatedUserDataFromHeaders(internalHeaders).id;
	console.log("🔍 userId:", userId);

	return (
		<nav className="bg-base-200 flex flex-col menu text-base-content h-screen w-80 p-4 overflow-hidden">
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
					{/* <SidebarLink */}
					{/* 	href={"/chat?agent=1"} */}
					{/* 	text={"Novo chat"} */}
					{/* 	icon={<BsPencilSquare />} */}
					{/* /> */}

					{/* <SidebarLink */}
					{/* 	text={"Como usar"} */}
					{/* 	href={"/chat/how-to-use"} */}
					{/* 	icon={<BsQuestionCircleFill />} */}
					{/* /> */}
					{/**/}
					{/* <li> */}
					{/* 	<Link */}
					{/* 		href={ */}
					{/* 			"https://drive.google.com/drive/folders/1-7bPaJzPKJr5fScbkWzO_HJkADAC17_v?usp=sharing" */}
					{/* 		} */}
					{/* 		target="_blank" */}
					{/* 		className="flex gap-2 text-base items-center px-4 py-2" */}
					{/* 	> */}
					{/* 		<FaRegFolderOpen className="size-5" /> */}
					{/* 		Material de Apoio */}
					{/* 	</Link> */}
					{/* </li> */}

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
}

