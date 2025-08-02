const requiredEnvVars = [
	"COGNITO_APP_CLIENT_ID",
	"COGNITO_APP_CLIENT_SECRET",
	"COGNITO_USER_POOL_ID",
	"STRIPE_SECRET_KEY",
	"STRIPE_PRODUCT_ID",
	"OPENAI_API_KEY",
	"OPENAI_ASSISTANT_IDS",
	"OPENAI_DEFAULT_ASSISTANT_IDX",
	"CONVERSATIONS_TABLE",
	"PUBLIC_URL",
];

const awsEnvVars = {
	AWS_REGION: process.env.AWS_REGION!,
	AWS_ACCESS_KEY_ID: process.env.APP_KEY!,
	AWS_SECRET_ACCESS_KEY: process.env.APP_SECRET!,
};

async function loadEnvironmentFromDot() {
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

	return {
		...awsEnvVars,
		PUBLIC_URL: process.env.PUBLIC_URL,
		COGNITO_USER_POOL_ID: process.env.COGNITO_USER_POOL_ID,
		COGNITO_APP_CLIENT_ID: process.env.COGNITO_APP_CLIENT_ID,
		COGNITO_APP_CLIENT_SECRET: process.env.COGNITO_APP_CLIENT_SECRET,
		STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
		STRIPE_PRODUCT_ID: process.env.STRIPE_PRODUCT_ID,
		OPENAI_API_KEY: process.env.OPENAI_API_KEY,
		OPENAI_ASSISTANT_IDS: process.env.OPENAI_ASSISTANT_IDS,
		OPENAI_DEFAULT_ASSISTANT_IDX: process.env.OPENAI_DEFAULT_ASSISTANT_IDX,
		CONVERSATIONS_TABLE: process.env.CONVERSATIONS_TABLE,
		PAYMENTS_HISTORY_TABLE: process.env.PAYMENTS_HISTORY_TABLE,
	};
}

module.exports = async () => {
	const env = await loadEnvironmentFromDot();

	return {
		eslint: {
			ignoreDuringBuilds: true,
		},
		env,
		experimental: {
			turbo: false,
		},
	};
};

