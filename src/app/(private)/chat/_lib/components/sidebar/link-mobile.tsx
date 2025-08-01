import Link from "next/link";
import React, { useRef } from "react";

interface SidebarLinkProps {
	href: string;
	text: string;
	icon?: React.ReactNode;
	conversationData?: {
		id: string;
		title: string;
	};
	pathname: string;
	onLongPress: (e: React.TouchEvent<HTMLAnchorElement>) => void;
	longPressTime?: number;
}

export default function SidebarLinkMobile({
	href,
	pathname,
	text,
	icon,
	onLongPress,
	longPressTime = 500,
}: SidebarLinkProps) {
	const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const pressEvent = useRef<React.TouchEvent<HTMLAnchorElement> | null>(
		null
	);

	const handleTouchStart = (e: React.TouchEvent<HTMLAnchorElement>) => {
		e.persist();
		pressEvent.current = e;

		pressTimer.current = setTimeout(() => {
			if (pressEvent.current) {
				onLongPress(pressEvent.current);
			}
		}, longPressTime);
	};

	const cancelLongPress = () => {
		if (pressTimer.current) {
			clearTimeout(pressTimer.current);
			pressTimer.current = null;
		}
		pressEvent.current = null;
	};

	const handleTouchEnd = () => {
		cancelLongPress();
	};

	const handleTouchMove = () => {
		cancelLongPress();
	};

	return (
		<Link
			href={href}
			onTouchStart={handleTouchStart}
			onTouchEnd={handleTouchEnd}
			onTouchMove={handleTouchMove}
            onContextMenu={(e) => e.preventDefault()}
			className={`flex group gap-2 text-base items-center px-4 py-2 ${pathname === href ? "bg-gray-800" : ""}`}
		>
			<div className="flex gap-2 items-center flex-1">
				{icon}
				<span>{text}</span>
			</div>
		</Link>
	);
}
