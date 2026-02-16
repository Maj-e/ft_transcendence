import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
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
			/*hmr: {
				protocol: 'wss',
				host: 'localhost',
				clientPort: 8443,
			},*/
	},
	build: {
		outDir: "dist",
	},
});
