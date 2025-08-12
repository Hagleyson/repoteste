"use client";

import { AssistantData } from "@/server/clients/gemini";
import { useRouter, useSearchParams } from "next/navigation";
import { BiSolidDownArrow } from "react-icons/bi";

export default function AssistantSelector({
	assistants,
}: {
	assistants: AssistantData[];
}) {
	const router = useRouter();
	const searchParams = useSearchParams();

	const agentFromURL = searchParams.get("agent");

	const selectedAgent = assistants.find(
		(assistant) => assistant.id === agentFromURL
	);

	const handleSelect = (assistantId: string) => {
		if (!assistantId) return;
		router.push(`/chat?agent=${assistantId}`);
	};

	return (
		<div className="dropdown dropdown-bottom dropdown-center">
			<div
				tabIndex={0}
				role="button"
				className="px-2 w-52 py-2 rounded-md flex items-center justify-between gap-3 border-2 border-gray-100/5"
			>
				<span className="truncate">
					{selectedAgent?.name || "Selecione um agente"}
				</span>
				<BiSolidDownArrow size={14} />
			</div>
			<div
				tabIndex={0}
				className="dropdown-content mt-3 menu menu-sm min-w-80 shadow bg-base-300 rounded-box z-[1] p-4"
			>
				{Array.isArray(assistants) &&
					assistants.map((assistant) => (
						<button
							onClick={() => handleSelect(assistant.id)}
							className="w-full py-2 flex text-start hover:bg-gray-200/5 px-4 rounded-md transition text-base text-gray-200"
							key={assistant.id}
						>
							{assistant.name}
						</button>
					))}
			</div>
		</div>
	);
}

