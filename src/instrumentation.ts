import packageJson from '../package.json';

export function register() {
	const version = packageJson.version;
	const environment = process.env.NODE_ENV;

	console.log(`App version: ${version}`);
	console.log(`Environment: ${environment}`);
	if (process.env.FORCE_LOCAL_ENV === "yes") {
		console.log("Running in local environment ( using .env )");
	}
}
