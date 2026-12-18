/// <reference types="vitest" />
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { handleAdminApiRequest } from "./worker/admin-handler";
import { handleHealthApiRequest } from "./worker/health-handler";
import {
  handleAuthApiRequest,
  handleContactSubmitRequest,
} from "./worker/security-handler";
import {
  handleStaffApiRequest,
  handleStorageApiRequest,
} from "./worker/staff-handler";

function localStaffApiPlugin(env: Record<string, string>): Plugin {
  return {
    name: "local-staff-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (
          !req.url ||
          (!req.url.startsWith("/api/auth/") &&
            req.url !== "/api/contact" &&
            !req.url.startsWith("/api/admin/") &&
            !req.url.startsWith("/api/staff/") &&
            !req.url.startsWith("/api/storage/") &&
            req.url !== "/api/cron/heartbeat" &&
            req.url !== "/api/developer/health-check")
        ) {
          return next();
        }
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const rawBody = Buffer.concat(chunks);
          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) {
            if (typeof v === "string") headers.set(k, v);
          }
          const webReq = new Request(`http://localhost:8080${req.url}`, {
            method: req.method || "GET",
            headers,
            body:
              req.method && req.method !== "GET" && req.method !== "HEAD"
                ? new Uint8Array(rawBody)
                : undefined,
          });
          const apiEnv = {
            SUPABASE_URL: env.VITE_SUPABASE_URL,
            SUPABASE_ANON_KEY: env.VITE_SUPABASE_ANON_KEY,
            SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY,
            CRON_SECRET: env.CRON_SECRET,
            TURNSTILE_SECRET_KEY: env.TURNSTILE_SECRET_KEY,
          };
          const webRes = req.url.startsWith("/api/auth/")
            ? await handleAuthApiRequest(webReq, apiEnv)
            : req.url === "/api/contact"
              ? await handleContactSubmitRequest(webReq, apiEnv)
              : req.url.startsWith("/api/admin/")
                ? await handleAdminApiRequest(webReq, apiEnv)
                : req.url.startsWith("/api/storage/")
                  ? await handleStorageApiRequest(webReq, apiEnv)
                  : req.url === "/api/cron/heartbeat" ||
                      req.url === "/api/developer/health-check"
                    ? await handleHealthApiRequest(webReq, apiEnv)
                    : await handleStaffApiRequest(webReq, apiEnv);
          res.statusCode = webRes.status;
          webRes.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await webRes.text());
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : "Local API error",
            })
          );
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    server: {
      host: "::",
      port: 8080,
      hmr: {
        overlay: false,
      },
    },
    plugins: [react(), localStaffApiPlugin(env)],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      sourcemap: false,
      minify: "terser",
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
        },
        mangle: true,
      },
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ["react", "react-dom", "react-router-dom"],
            "ui-core": [
              "@radix-ui/react-accordion",
              "@radix-ui/react-dialog",
              "@radix-ui/react-dropdown-menu",
              "lucide-react",
            ],
            animation: ["framer-motion"],
          },
        },
      },
      chunkSizeWarningLimit: 1000,
    },
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: "./src/test/setup.ts",
    },
  };
});
