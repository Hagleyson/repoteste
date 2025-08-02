import type { Config } from "tailwindcss";
import daisyui from "daisyui";

export default {
	content: [
		"./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/components/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/app/**/*.{js,ts,jsx,tsx,mdx}",
	],
	theme: {
		extend: {
			colors: {
				cBlue: "#017FE7",
				cYellow: "#F6D860",
				cGray: "#2C3E50",
				background: "var(--background)",
				foreground: "var(--foreground)",
				"luxury-teal": "#2CA6A4",
				"luxury-purple": "#8B5CF6",
			},
			animation: {
				"spin-slow": "spin 20s linear infinite",
			},
			backgroundImage: {
				"gradient-purple":
					"linear-gradient(135deg, #6D28D9 0%, #C084FC 100%)",
			},
			boxShadow: {
				"neon-purple":
					"0 0 10px rgba(176, 38, 255, 0.6), 0 0 20px rgba(176, 38, 255, 0.4)",
			},
		},
	},
	plugins: [daisyui],
	daisyui: {
		themes: ["light", "dark"],
	},
	darkMode: ["selector", '[data-theme="dark"]'],
} satisfies Config;

