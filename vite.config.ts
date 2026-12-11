/// <reference types="vitest/config" />
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/* Address of the PHP server started by npm run dev. Vite forwards /api/* requests to it. */
const PHP_DEV_ADDRESS = "127.0.0.1:8099";

/*
  Starts the website's PHP backend (website/backend/) together with the dev server, so forms use the
  same /api/send-form.php as on Hostinger. Local mailbox settings go in
  website/backend/form-mail-config.php, which is git-ignored. See website/backend/README.md.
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
  Serves the dashboard for its tab URLs (such as /admin/destinations) and the booking system for
  its pages (such as /ailovebookingforecast/bookings/AL2612-00042) in npm run dev and npm run
  preview. public/.htaccess does the same on Hostinger.
*/
function adminTabPages(): Plugin {
  const rewrite = (base: string) => (request: { url?: string }, _: unknown, next: () => void) => {
    const adminPath = `${base}admin/`;
    const forecastPath = `${base}ailovebookingforecast/`;
    const path = request.url?.split("?")[0] ?? "";
    /*
      Matches a single extra path segment without a dot, so /admin/destinations matches and
      /admin/src/main.tsx does not.
    */
    if (path.startsWith(adminPath) && /^[\w-]+\/?$/.test(path.slice(adminPath.length))) {
      request.url = `${adminPath}index.html`;
    }
    /* Booking system pages can be several segments deep. Source files always contain a dot. */
    if (
      path.startsWith(forecastPath) &&
      /^[\w-]+(\/[\w-]+)*\/?$/.test(path.slice(forecastPath.length))
    ) {
      request.url = `${forecastPath}index.html`;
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
      /* The website, the dashboard and their shared code. */
      "@website": fileURLToPath(new URL("./website/src", import.meta.url)),
      "@admin": fileURLToPath(new URL("./admin/src", import.meta.url)),
      "@shared": fileURLToPath(new URL("./shared", import.meta.url)),
      "@forecast": fileURLToPath(new URL("./ailovebookingforecast/src", import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      /*
        Three separate entry pages: the website, the dashboard at /admin/ and the booking system at
        /ailovebookingforecast/. Visitors never download the dashboard or booking system code.
      */
      input: {
        site: fileURLToPath(new URL("./index.html", import.meta.url)),
        admin: fileURLToPath(new URL("./admin/index.html", import.meta.url)),
        forecast: fileURLToPath(new URL("./ailovebookingforecast/index.html", import.meta.url)),
      },
    },
  },
  server: {
    proxy: {
      "/api": {
        target: `http://${PHP_DEV_ADDRESS}`,
        changeOrigin: true,
        /*
          The PHP backend only accepts requests from its own site. In development the page runs on
          localhost:5173 and PHP on a different port, so local pages are treated as the same site.
          Development only.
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
    include: [
      "website/src/**/*.test.ts",
      "admin/src/**/*.test.ts",
      "ailovebookingforecast/src/**/*.test.ts",
      "shared/**/*.test.ts",
    ],
  },
});
