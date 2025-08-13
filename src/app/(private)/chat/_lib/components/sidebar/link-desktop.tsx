import React from "react";
import Link from "next/link";
import { BsXCircle, BsPencil, BsThreeDots } from "react-icons/bs";

interface SidebarLinkProps {
	href: string;
	text: string;
	icon?: React.ReactNode;
	conversationData?: {
		id: string;
		title: string;
	};
	pathname: string;
	onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
	onEdit?: (conversationId: string, currentName: string) => void;
}

export default function SidebarLinkDesktop({
	href,
	pathname,
	text,
	icon,
	conversationData,
	onClick,
	onEdit,
}: SidebarLinkProps) {
	const handleEdit = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.stopPropagation();
		e.preventDefault();
		if (conversationData && onEdit) {
			onEdit(conversationData.id, conversationData.title);
		}
	};

	const handleDelete = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.stopPropagation();
		e.preventDefault();
		onClick(e);
	};

	return (
		<div className="relative w-full">
			<Link
				href={href}
				className={`relative flex text-base items-center px-4 py-2 w-full ${pathname === href ? "bg-base-300" : ""}`}
			>
				<div className="flex gap-2 items-center min-w-0 flex-1 pr-8">
					{icon}
					<span className="truncate">{text}</span>
				</div>
			</Link>

			{conversationData && (
				<div
					className="absolute right-2 top-1/2 transform -translate-y-1/2"
					onMouseEnter={(e) => {
						const menu =
							e.currentTarget.parentElement?.querySelector(
								".hover-menu"
							) as HTMLElement;
						if (menu) {
							menu.style.opacity = "1";
							menu.style.pointerEvents = "auto";
						}
					}}
					onMouseLeave={(e) => {
						// Delay para permitir que o mouse vá para o menu
						setTimeout(() => {
							const menu =
								e.currentTarget.parentElement?.querySelector(
									".hover-menu"
								) as HTMLElement;
							if (menu && !menu.matches(":hover")) {
								menu.style.opacity = "0";
								menu.style.pointerEvents = "none";
							}
						}, 100);
					}}
				>
					<button
						onClick={(e) => {
							e.stopPropagation();
							e.preventDefault();
						}}
						className="p-1 hover:text-gray-600 dark:hover:text-gray-400 transition-colors duration-300"
					>
						<BsThreeDots />
					</button>
				</div>
			)}

			{/* Menu de contexto - aparece apenas no hover */}
			{conversationData && (
				<div
					className="hover-menu absolute left-[190px] top-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10 min-w-32 transition-opacity duration-200 pointer-events-none"
					style={{ opacity: 0 }}
					onMouseEnter={(e) => {
						e.currentTarget.style.opacity = "1";
						e.currentTarget.style.pointerEvents = "auto";
					}}
					onMouseLeave={(e) => {
						e.currentTarget.style.opacity = "0";
						e.currentTarget.style.pointerEvents = "none";
					}}
				>
					<button
						onClick={handleEdit}
						className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
					>
						<BsPencil className="text-blue-600" />
						Editar Nome
					</button>
					<button
						onClick={handleDelete}
						className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-red-600"
					>
						<BsXCircle />
						Excluir
					</button>
				</div>
			)}
		</div>
	);
}

