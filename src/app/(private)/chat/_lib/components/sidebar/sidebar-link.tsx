"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useDialogContext } from "@/app/(private)/chat/_lib/contexts/dialog-context";
import { useIsMobile } from "../../hooks/useIsMobile";
import SidebarLinkDesktop from "./link-desktop";
import SidebarLinkMobile from "./link-mobile";

interface SidebarLinkProps {
	href: string;
	text: string;
	icon?: React.ReactNode;
	conversationData?: {
		id: string;
		title: string;
	};
}

export default function SidebarLink({
	href,
	text,
	icon,
	conversationData,
}: SidebarLinkProps) {
	const { openModal } = useDialogContext();

	const pathname = usePathname();
	const isMobile = useIsMobile();

	const handleEdit = (conversationId: string, currentName: string) => {
		// Abrir modal de edição
		openModal({
			type: "edit-name",
			conversationId,
			currentName,
		});
	};

	useEffect(() => {
		document.getElementById("sidebar")?.click();
	}, [pathname]);

	const handleDelete = (
		e:
			| React.TouchEvent<HTMLAnchorElement>
			| React.MouseEvent<HTMLButtonElement>
	) => {
		e.stopPropagation();
		e.preventDefault();

		if (!conversationData) return;

		openModal({
			conversationTitle: conversationData?.title,
			conversationId: conversationData?.id,
		});
	};

	return (
		<>
			<li>
				{isMobile ? (
					<SidebarLinkMobile
						href={href}
						pathname={pathname}
						text={text}
						icon={icon}
						conversationData={conversationData}
						onLongPress={handleDelete}
					/>
				) : (
					<SidebarLinkDesktop
						href={href}
						pathname={pathname}
						text={text}
						icon={icon}
						conversationData={conversationData}
						onClick={handleDelete}
						onEdit={handleEdit}
					/>
				)}
			</li>
		</>
	);
}

