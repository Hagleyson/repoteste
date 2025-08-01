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
			},
			animation: {
				"spin-slow": "spin 20s linear infinite",
			},
			backgroundImage: {
				"gradient-teal":
					"linear-gradient(135deg, #1A7F7D 0%, #2CA6A4 100%)",
			},
		},
	},
	plugins: [daisyui],
	daisyui: {
		themes: ["light", "dark"],
	},
	darkMode: ["selector", '[data-theme="dark"]'],
} satisfies Config;
