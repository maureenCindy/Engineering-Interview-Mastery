import { defineConfig } from "vitest/config";

const apiProxy = Object.fromEntries(["/api", "/oauth2", "/login/oauth2", "/logout"].map(path => [path, { target: "http://127.0.0.1:8080", changeOrigin: false }]));

const commonHeaders={"X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer"};
const framePolicy="frame-ancestors 'none'; base-uri 'none'; object-src 'none'";
export default defineConfig({
  server: { host: "127.0.0.1", port: 5173, strictPort: true, proxy: apiProxy, headers:{...commonHeaders,"Content-Security-Policy":framePolicy} },
  preview: { host: "127.0.0.1", port: 4173, strictPort: true, proxy: apiProxy, headers:{...commonHeaders,"Content-Security-Policy":framePolicy+"; default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'"} },
  test: { environment: "jsdom", setupFiles: ["./src/test-setup.ts"], exclude: ["e2e/**", "node_modules/**", "dist/**"] }
});
