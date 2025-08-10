const requiredEnvVars = [
	"COGNITO_APP_CLIENT_ID",
	"COGNITO_APP_CLIENT_SECRET",
	"COGNITO_USER_POOL_ID",
	"STRIPE_SECRET_KEY",
	"STRIPE_PRODUCT_ID",
	"OPENAI_API_KEY",
	"GEMINI_API_KEY",
	"GEMINI_DEFAULT_MODEL_IDX",
	"OPENAI_ASSISTANT_IDS",
	"OPENAI_DEFAULT_ASSISTANT_IDX",
	"CONVERSATIONS_TABLE",
	"PUBLIC_URL",
];

// Validação de variáveis de ambiente apenas uma vez
const missingVars = requiredEnvVars.filter((key) => {
	return !process.env[key];
});

if (missingVars.length > 0) {
	console.error(
		`Could not find the following environment variables: ${missingVars.join(", ")}`
	);
	console.error(
		"Please make sure to set them before running the application."
	);
	process.exit(1);
}

/** @type {import('next').NextConfig} */
const nextConfig = {
	eslint: {
		ignoreDuringBuilds: true,
	},
	env: {
		AWS_REGION: process.env.AWS_REGION!,
		AWS_ACCESS_KEY_ID: process.env.APP_KEY!,
		AWS_SECRET_ACCESS_KEY: process.env.APP_SECRET!,
		PUBLIC_URL: process.env.PUBLIC_URL,
		COGNITO_USER_POOL_ID: process.env.COGNITO_USER_POOL_ID,
		COGNITO_APP_CLIENT_ID: process.env.COGNITO_APP_CLIENT_ID,
		COGNITO_APP_CLIENT_SECRET: process.env.COGNITO_APP_CLIENT_SECRET,
		STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
		STRIPE_PRODUCT_ID: process.env.STRIPE_PRODUCT_ID,
		OPENAI_API_KEY: process.env.OPENAI_API_KEY,
		GEMINI_API_KEY: process.env.GEMINI_API_KEY,
		GEMINI_DEFAULT_MODEL_IDX: process.env.GEMINI_DEFAULT_MODEL_IDX,
		OPENAI_ASSISTANT_IDS: process.env.OPENAI_ASSISTANT_IDS,
		OPENAI_DEFAULT_ASSISTANT_IDX: process.env.OPENAI_DEFAULT_ASSISTANT_IDX,
		CONVERSATIONS_TABLE: process.env.CONVERSATIONS_TABLE,
		PAYMENTS_HISTORY_TABLE: process.env.PAYMENTS_HISTORY_TABLE,
	},
	experimental: {
		turbo: false,
	},
};

module.exports = nextConfig;

