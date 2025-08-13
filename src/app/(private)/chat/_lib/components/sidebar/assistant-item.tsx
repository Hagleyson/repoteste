"use client";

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
			<div className="size-14 bg-gradient-to-br from-purple-600 to-blue-600 rounded-md border-2 border-gray-200/10 flex items-center justify-center">
				<span className="text-white text-2xl font-bold">
					{id === "1" ? "📝" : "💡"}
				</span>
			</div>
			<div className="flex flex-col">
				<span className="text-base truncate font-bold" title={name}>
					{name}
				</span>
				<span className="text-xs text-gray-300 truncate">
					{id === "1" ? "Criação de Conteúdo" : "Iluminação Premium"}
				</span>
			</div>
		</Link>
	);
}

