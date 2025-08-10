// Teste manual de carregamento do arquivo .env
const fs = require("fs");
const path = require("path");

console.log("🧪 Testando carregamento manual do arquivo .env...");

// Carrega o arquivo .env manualmente
function loadEnvFile() {
	try {
		const envPath = path.join(__dirname, ".env");
		console.log("📁 Caminho do arquivo .env:", envPath);

		if (!fs.existsSync(envPath)) {
			console.error("❌ Arquivo .env não encontrado!");
			return false;
		}

		console.log("✅ Arquivo .env encontrado");

		const envContent = fs.readFileSync(envPath, "utf8");
		console.log("📏 Tamanho do arquivo:", envContent.length, "caracteres");

		// Parse manual das variáveis
		const envVars = {};
		envContent.split("\n").forEach((line) => {
			line = line.trim();
			if (line && !line.startsWith("#")) {
				const equalIndex = line.indexOf("=");
				if (equalIndex > 0) {
					const key = line.substring(0, equalIndex);
					const value = line.substring(equalIndex + 1);
					envVars[key] = value;
				}
			}
		});

		console.log("\n🔍 Variáveis encontradas no arquivo .env:");
		Object.keys(envVars).forEach((key) => {
			if (key.startsWith("GEMINI")) {
				const value = envVars[key];
				console.log(
					`${key}: ${value ? value.substring(0, 30) + "..." : "VAZIA"}`
				);
			}
		});

		// Verifica variáveis específicas
		console.log("\n🎯 Verificação das variáveis Gemini:");
		console.log(
			"GEMINI_API_KEY:",
			envVars.GEMINI_API_KEY ? "✅ ENCONTRADA" : "❌ NÃO ENCONTRADA"
		);
		console.log(
			"GEMINI_MODEL_NAMES:",
			envVars.GEMINI_MODEL_NAMES ? "✅ ENCONTRADA" : "❌ NÃO ENCONTRADA"
		);
		console.log(
			"GEMINI_DEFAULT_MODEL_IDX:",
			envVars.GEMINI_DEFAULT_MODEL_IDX
				? "✅ ENCONTRADA"
				: "❌ NÃO ENCONTRADA"
		);

		if (envVars.GEMINI_API_KEY) {
			console.log(
				"🔑 API Key encontrada, comprimento:",
				envVars.GEMINI_API_KEY.length
			);
			console.log(
				"🔑 Primeiros caracteres:",
				envVars.GEMINI_API_KEY.substring(0, 10)
			);
			console.log(
				"🔑 Últimos caracteres:",
				envVars.GEMINI_API_KEY.substring(
					envVars.GEMINI_API_KEY.length - 10
				)
			);
		}

		return true;
	} catch (error) {
		console.error("❌ Erro ao carregar arquivo .env:", error.message);
		return false;
	}
}

// Executa o teste
loadEnvFile();
