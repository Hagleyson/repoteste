import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { handleKiwifyWebhook } from "@/server/clients/kiwify";

export async function POST(request: Request) {
    try {
        console.log("🔔 Webhook Kiwify recebido");
        
        const headersList = await headers();
        const url = new URL(request.url);
        
        console.log("📝 Headers e Query Params:", {
            headerSignature: headersList.get("x-kiwify-signature"),
            contentType: headersList.get("content-type"),
            userAgent: headersList.get("user-agent")
        });


        const body = await request.text();
        console.log("📦 Corpo da requisição:", body);

        const result = await handleKiwifyWebhook(body);
        console.log("✅ Webhook processado com sucesso:", result);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("❌ Erro ao processar webhook:", error);
        return NextResponse.json(
            { error: "Erro ao processar webhook" },
            { status: 500 }
        );
    }
} 