import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "");
	const apiTarget = env.VITE_DEV_API_TARGET || process.env.VITE_DEV_API_TARGET;
	const hmrHost = env.VITE_HMR_HOST || process.env.VITE_HMR_HOST || 'localhost';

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
				allowedHosts: true,
				watch: {
					usePolling: true,
					interval: 1000,
				},
				hmr: {
					protocol: 'wss',
					host: hmrHost,
					clientPort: 8443,
				},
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
