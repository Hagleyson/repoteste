"use server";

import DeleteConversationDialog from "@/app/(private)/chat/_lib/components/modals/delete-conversation-dialog";
import EditConversationNameDialog from "@/app/(private)/chat/_lib/components/modals/edit-conversation-name-dialog";
import Sidebar from "@/app/(private)/chat/_lib/components/sidebar/sidebar";
import { DialogContextProvider } from "@/app/(private)/chat/_lib/contexts/dialog-context";
import { getAuthenticatedUserDataFromHeaders } from "@/server/auth/headers";
import { headers } from "next/headers";
import Link from "next/link";
import React from "react";
import { FaUserLarge } from "react-icons/fa6";
import {
	IoLogOutOutline,
	IoLogoWhatsapp,
	IoMenuOutline,
	IoSettingsOutline,
} from "react-icons/io5";
import { logout } from "../actions";

export default async function ChatLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const internalHeaders = await headers();
	const userId = getAuthenticatedUserDataFromHeaders(internalHeaders);

	return (
		<DialogContextProvider>
			<div className="drawer md:drawer-open">
				<input id="sidebar" type="checkbox" className="drawer-toggle" />
				<div className="drawer-content flex flex-col h-[100dvh]">
					<div className="navbar bg-purple-900 px-5 sm:px-10">
						<div className="grid grid-cols-4 md:grid-cols-2 w-full">
							<label
								htmlFor="sidebar"
								className="drawer-button md:hidden"
							>
								<IoMenuOutline className="size-7" />
							</label>
							<div className="flex items-center justify-center md:justify-start col-span-2 md:col-span-1" />
							<div className="flex justify-end">
								<div className="dropdown dropdown-end">
									<div
										tabIndex={0}
										role="button"
										className="btn btn-ghost btn-circle avatar"
									>
										<div className="size-7 md:size-10 rounded-full bg-base-300">
											<FaUserLarge className="size-6 md:size-9 translate-x-[2px] translate-y-2" />
										</div>
									</div>
									<div
										tabIndex={0}
										className="menu menu-sm dropdown-content bg-purple-900 rounded-box z-[1] mt-3 p-2 shadow"
									>
										<div className="w-full overflow-hidden overflow-ellipsis">
											<div className="flex gap-3 text-base items-center px-4 pt-2">
												<FaUserLarge className="size-7" />
												<div className="flex flex-col gap-0 items-start justify-center">
													<p>{userId.name}</p>
													<p className="text-xs">
														{userId.email}
													</p>
												</div>
											</div>
										</div>
										<div className="divider my-3"></div>
										<ul className="flex flex-col gap-2">
											<li>
												<Link
													href={
														"https://wa.me/5551997760077"
													}
													target="_blank"
													className="flex gap-2 text-base items-center px-4 py-2"
												>
													<IoLogoWhatsapp className="size-5" />
													Fale conosco
												</Link>
											</li>
											<li>
												<Link
													href={"/settings"}
													className="flex gap-2 text-base items-center px-4 py-2"
												>
													<IoSettingsOutline className="size-5" />
													Configurações
												</Link>
											</li>
											<li>
												<button
													onClick={logout}
													className="flex gap-2 text-base items-center px-4 py-2"
												>
													<IoLogOutOutline className="size-5" />
													Sair
												</button>
											</li>
										</ul>
									</div>
								</div>
							</div>
						</div>
					</div>
					{children}
				</div>
				<div className="drawer-side">
					<label
						htmlFor="sidebar"
						aria-label="close sidebar"
						className="drawer-overlay"
					></label>
					<Sidebar />
				</div>
			</div>

			<DeleteConversationDialog />
			<EditConversationNameDialog />
		</DialogContextProvider>
	);
}

