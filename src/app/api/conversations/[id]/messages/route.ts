import { NextRequest, NextResponse } from "next/server";
import { getConversationMessages } from "@/app/(private)/chat/actions";

export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id } = await params;

		if (!id) {
			return NextResponse.json(
				{ error: "ID da conversa é obrigatório" },
				{ status: 400 }
			);
		}

		const messages = await getConversationMessages(id);

		return NextResponse.json(messages);
	} catch (error) {
		console.error("❌ [API] Erro ao buscar mensagens:", error);

		return NextResponse.json(
			{ error: "Erro interno do servidor" },
			{ status: 500 }
		);
	}
}

