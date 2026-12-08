/// <reference types="vitest/config" />
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** Where "npm run dev" runs the PHP backend; Vite forwards /api/* there. */
const PHP_DEV_ADDRESS = "127.0.0.1:8099";

/**
 * Runs the PHP backend (backend/) next to the dev server, so the forms send through the
 * same /api/send-form.php as on Hostinger. Mailbox settings for local testing go in
 * backend/form-mail-config.php (git-ignored); see backend/README.md.
 */
function phpBackend(): Plugin {
  let php: ChildProcess | undefined;
  return {
    name: "ailove:php-backend",
    apply: "serve",
    configureServer(server) {
      if (process.env.VITEST) return;
      const backendDir = fileURLToPath(new URL("./backend", import.meta.url));
      const mailConfig = fileURLToPath(new URL("./backend/form-mail-config.php", import.meta.url));
      php = spawn("php", ["-S", PHP_DEV_ADDRESS, "-t", backendDir], {
        stdio: "ignore",
        env: {
          ...process.env,
          ...(existsSync(mailConfig) ? { AILOVE_FORM_MAIL_CONFIG: mailConfig } : {}),
        },
      });
      php.on("error", () =>
        server.config.logger.warn(
          "PHP is not installed, so /api/send-form.php won't work in dev (forms use the backup).",
        ),
      );
      server.httpServer?.on("close", () => php?.kill());
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), phpBackend()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@admin": fileURLToPath(new URL("./admin/src", import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      // Two separate pages: the website, and the admin dashboard at /admin/ (admin/).
      // Visitors never download the dashboard's code.
      input: {
        site: fileURLToPath(new URL("./index.html", import.meta.url)),
        admin: fileURLToPath(new URL("./admin/index.html", import.meta.url)),
      },
    },
  },
  server: {
    proxy: {
      "/api": {
        target: `http://${PHP_DEV_ADDRESS}`,
        changeOrigin: true,
        // The backend only accepts its own site. In dev the page is on localhost:5173 but PHP
        // runs on another port, so present local pages as same-site (dev only).
        configure: (proxy) =>
          proxy.on("proxyReq", (request) => {
            const origin = request.getHeader("origin");
            if (
              typeof origin === "string" &&
              /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
            ) {
              request.setHeader("origin", `http://${PHP_DEV_ADDRESS}`);
            }
          }),
      },
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "admin/src/**/*.test.ts"],
  },
});
