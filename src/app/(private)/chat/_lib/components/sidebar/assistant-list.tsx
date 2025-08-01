"use server";

import { getAllAssistants } from "../../../actions";
import { AssistantItem } from "./assistant-item";

export default async function AssistantList() {
	const assistants = await getAllAssistants();

	if (!Array.isArray(assistants)) {
		return (
			<p className="text-red-500 text-base font-semibold">
				Erro ao carregar agentes
			</p>
		);
	}

	return (
		<div className="flex w-full flex-col max-h-56 overflow-auto gap-3">
			{assistants.length > 0 &&
				assistants.map((assistant) => (
					<AssistantItem
						key={assistant.id}
						id={assistant.id}
						name={assistant.name}
					/>
				))}
		</div>
	);
}

