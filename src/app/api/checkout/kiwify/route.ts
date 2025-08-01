import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { cognitoGetUserInfo } from "@/server/clients/cognito";
import { createKiwifyCheckoutUrl } from "@/server/clients/kiwify";

export async function POST() {
    try {
        const cookieStore = await cookies();
        const accessToken = cookieStore.get("accessToken")?.value;
        const idToken = cookieStore.get("idToken")?.value;

        if (!accessToken || !idToken) {
            return NextResponse.json(
                { error: "Usuário não autenticado" },
                { status: 401 }
            );
        }

        const userData = await cognitoGetUserInfo(accessToken, idToken);
        const checkoutUrl = await createKiwifyCheckoutUrl(userData.email);
        return NextResponse.json({ url: checkoutUrl });
    } catch (error) {
        console.error("Error creating checkout URL:", error);
        return NextResponse.json(
            { error: "Failed to create checkout URL" },
            { status: 500 }
        );
    }
} 