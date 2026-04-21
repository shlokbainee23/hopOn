import path from "node:path";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const gateway = env.VITE_PUSHER_GATEWAY_URL || "http://localhost:4000";

  return {
    plugins: [react()],
    resolve: {
      alias: { "@": path.resolve(__dirname, "src") },
    },
    test: {
      environment: "jsdom",
      include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
      passWithNoTests: true,
    },
    server: {
      proxy: {
        "/api/pusher": {
          target: gateway,
          changeOrigin: true,
        },
        "/api/auth": {
          target: gateway,
          changeOrigin: true,
        },
        "/api/rides": {
          target: gateway,
          changeOrigin: true,
        },
        "/api/users": {
          target: gateway,
          changeOrigin: true,
        },
        "/api/account": {
          target: gateway,
          changeOrigin: true,
        },
      },
    },
  };
});
