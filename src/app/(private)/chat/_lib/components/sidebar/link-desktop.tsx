import React from "react";
import Link from "next/link";
import { BsXCircle } from "react-icons/bs";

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
}

export default function SidebarLinkDesktop({
	href,
	pathname,
	text,
	icon,
	conversationData,
	onClick,
}: SidebarLinkProps) {
	return (
		<Link
			href={href}
			className={`flex group gap-2 text-base items-center px-4 py-2 ${pathname === href ? "bg-base-300" : ""}`}
		>
			<div className="flex gap-2 items-center flex-1">
				{icon}
				<span>{text}</span>
			</div>

			{conversationData && (
				<button
					onClick={onClick}
					className="p-1 hidden group-hover:block hover:text-red-500 transition-colors duration-300"
				>
					<BsXCircle />
				</button>
			)}
		</Link>
	);
}
