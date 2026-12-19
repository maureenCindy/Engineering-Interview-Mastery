import { defineConfig } from "vitest/config";

const apiProxy = Object.fromEntries(["/api", "/oauth2", "/login/oauth2", "/logout"].map(path => [path, { target: "http://127.0.0.1:8080", changeOrigin: false }]));

export default defineConfig({
  server: { host: "127.0.0.1", port: 5173, strictPort: true, proxy: apiProxy },
  preview: { host: "127.0.0.1", port: 4173, strictPort: true, proxy: apiProxy },
  test: { environment: "jsdom", setupFiles: ["./src/test-setup.ts"], exclude: ["e2e/**", "node_modules/**", "dist/**"] }
});
