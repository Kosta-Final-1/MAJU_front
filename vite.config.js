import process from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { BACKEND_URL } = loadEnv(mode, process.cwd(), "BACKEND_");
  return {
    plugins: [react()],
    server: {
      proxy: BACKEND_URL && {
        "/api": {
          target: BACKEND_URL,
          changeOrigin: true,
        },
      },
    },
  };
});
