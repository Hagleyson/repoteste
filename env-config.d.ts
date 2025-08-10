import { string } from "zod";

declare namespace NodeJS {
	interface ProcessEnv {
		NODE_ENV: "development" | "production" | "staging";
		PUBLIC_URL: string;
		COGNITO_APP_CLIENT_ID: string;
		COGNITO_APP_CLIENT_SECRET: string;
		COGNITO_USER_POOL_ID: string;
		STRIPE_SECRET_KEY: string;
		STRIPE_PRODUCT_ID: string;
		OPENAI_API_KEY: string;
		OPENAI_ASSISTANT_IDS: string;
		CONVERSATIONS_TABLE: string;
		PAYMENTS_HISTORY_TABLE: string;
		FORCE_LOCAL_ENV: "yes" | "no";
		GEMINI_API_KEY: string;
		GEMINI_DEFAULT_MODEL_IDX: string;
	}
}

