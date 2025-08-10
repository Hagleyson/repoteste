"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface AssistantItemProps {
	id: string;
	name: string;
}

export function AssistantItem({ id, name }: AssistantItemProps) {
	const searchParams = useSearchParams();
	const selectedAgent = searchParams.get("agent");
	const isSelected = selectedAgent === id;

	return (
		<Link
			href={`/chat?agent=${id}`}
			className={`p-4 py-6 border border-white/10 transition rounded-2xl flex items-center gap-3 ${
				isSelected ? "bg-blue-400/20" : "hover:bg-gray-400/5"
			}`}
		>
			<Image
				alt="Logo"
				width={50}
				height={50}
				src="/Logos/Logo.png"
				className="size-14 bg-gray-900 rounded-md border-2 border-gray-200/10"
			/>
			<span className="text-base truncate font-bold" title={name}>
				{name}
			</span>
		</Link>
	);
}

