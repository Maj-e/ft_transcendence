import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "");
	const apiTarget = env.VITE_DEV_API_TARGET || process.env.VITE_DEV_API_TARGET;

	return {
		plugins: [react()],
		resolve: {
			alias: {
				'@': path.resolve(__dirname, 'src')
			}
		},
		server: {
				host: true,
				port: Number(process.env.FRONTEND_PORT) || 5173,
				hmr: false,
				allowedHosts: true,
				proxy: apiTarget ? {
					"/api": {
						target: apiTarget,
						changeOrigin: true,
					}
				} : undefined,
				/*hmr: {
					protocol: 'wss',
					host: 'localhost',
					clientPort: 8443,
				},*/
		},
		build: {
			outDir: "dist",
		},
	};
});
