import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
	plugins: [react()],
	server: {
			host: true,
			port: Number(process.env.FRONTEND_PORT) || 5173,
			hmr: false,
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
