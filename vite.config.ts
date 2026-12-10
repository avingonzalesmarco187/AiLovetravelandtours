/// <reference types="vitest/config" />
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/* Where npm run dev starts PHP. Vite forwards /api/* to it. */
const PHP_DEV_ADDRESS = "127.0.0.1:8099";

/*
  Starts the website's PHP backend (website/backend/) alongside the dev server, so forms go through
  the same /api/send-form.php as on Hostinger. For local mailbox settings use
  website/backend/form-mail-config.php (it's git ignored), see website/backend/README.md.
*/
function phpBackend(): Plugin {
  let php: ChildProcess | undefined;
  return {
    name: "ailove:php-backend",
    apply: "serve",
    configureServer(server) {
      if (process.env.VITEST) return;
      const backendDir = fileURLToPath(new URL("./website/backend", import.meta.url));
      const mailConfig = fileURLToPath(
        new URL("./website/backend/form-mail-config.php", import.meta.url),
      );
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

/*
  Serves the dashboard for its tab URLs (/admin/destinations etc.) in npm run dev and npm run
  preview. Same job public/.htaccess does on Hostinger.
*/
function adminTabPages(): Plugin {
  const rewrite = (base: string) => (request: { url?: string }, _: unknown, next: () => void) => {
    const adminPath = `${base}admin/`;
    const path = request.url?.split("?")[0] ?? "";
    /*
      Just one extra path part with no dot, so /admin/destinations matches but /admin/src/main.tsx
      doesn't.
    */
    if (path.startsWith(adminPath) && /^[\w-]+\/?$/.test(path.slice(adminPath.length))) {
      request.url = `${adminPath}index.html`;
    }
    next();
  };
  return {
    name: "ailove:admin-tab-pages",
    configureServer(server) {
      server.middlewares.use(rewrite(server.config.base));
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite(server.config.base));
    },
  };
}

/* https://vite.dev/config/ */
export default defineConfig({
  plugins: [react(), tailwindcss(), phpBackend(), adminTabPages()],
  resolve: {
    alias: {
      /* The website, the dashboard, and the code they share. */
      "@website": fileURLToPath(new URL("./website/src", import.meta.url)),
      "@admin": fileURLToPath(new URL("./admin/src", import.meta.url)),
      "@shared": fileURLToPath(new URL("./shared", import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      /*
        Two separate pages, the website and the dashboard at /admin/. Visitors never load the
        dashboard code.
      */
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
        /*
          The PHP backend only accepts requests from its own site. In dev the page runs on
          localhost:5173 and PHP on another port, so make local pages look same site. Dev only.
        */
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
    include: ["website/src/**/*.test.ts", "admin/src/**/*.test.ts", "shared/**/*.test.ts"],
  },
});
