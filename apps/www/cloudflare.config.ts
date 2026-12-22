import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "calendar-docs",
		compatibilityDate: "2026-01-20",
		compatibilityFlags: [
			"nodejs_compat",
		],
		entrypoint: "./src/server.ts",
		workersDev: false,
		observability: {
			enabled: true,
		},
		assets: {
			runWorkerFirst: [
				"/",
				"/docs",
				"/docs/*",
				"/api/*",
			],
		},
		domains: [
			"calendar.gobrand.app",
		],
		env: {
			ASSETS: bindings.assets(),
		},
	},
});
