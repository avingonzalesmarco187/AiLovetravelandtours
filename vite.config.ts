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
  Serves the AiLove Command Center for its tab URLs (such as /ailovecommandcenter/destinations) and the AiLove
  System for its pages (such as /ailovesystem/bookings/AL2612-00042) under npm run dev and npm run
  preview. The old /admin/, /webadmin/ and /ailovebookingforecast/ addresses redirect to the new ones.
  public/.htaccess does the same on Hostinger.
*/
function adminTabPages(): Plugin {
  const rewrite =
    (base: string) =>
    (
      request: { url?: string },
      response: { statusCode: number; setHeader(name: string, value: string): void; end(): void },
      next: () => void,
    ) => {
      const adminPath = `${base}ailovecommandcenter/`;
      const forecastPath = `${base}ailovesystem/`;
      const [path = "", query] = (request.url ?? "").split("?");
      /*
        Old links. Only paths without a dot are redirected, because in development the apps load their
        source files from ailovecommandcenter/src and ailovesystem/src, which always contain a dot.
      */
      for (const [oldFolder, newPath] of [
        ["admin", adminPath],
        ["webadmin", adminPath],
        ["ailovebookingforecast", forecastPath],
      ] as const) {
        const oldPath = `${base}${oldFolder}`;
        const rest = path.slice(oldPath.length);
        if (path.startsWith(oldPath) && (rest === "" || /^\/[\w/-]*$/.test(rest))) {
          response.statusCode = 301;
          response.setHeader(
            "Location",
            `${newPath}${rest.replace(/^\//, "")}${query ? `?${query}` : ""}`,
          );
          response.end();
          return;
        }
      }
      /*
        Matches a single extra path segment without a dot, so /ailovecommandcenter/destinations matches and a
        source file doesn't.
      */
      if (path.startsWith(adminPath) && /^[\w-]+\/?$/.test(path.slice(adminPath.length))) {
        request.url = `${adminPath}index.html`;
      }
      /* AiLove System pages can be several segments deep. Source files always contain a dot. */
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
      "@admin": fileURLToPath(new URL("./ailovecommandcenter/src", import.meta.url)),
      "@shared": fileURLToPath(new URL("./shared", import.meta.url)),
      "@forecast": fileURLToPath(new URL("./ailovesystem/src", import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      /*
        Three separate entry pages. The website, the AiLove Command Center at /ailovecommandcenter/ and the
        AiLove System at /ailovesystem/. Website visitors never download the dashboard or AiLove
        System code.
      */
      input: {
        site: fileURLToPath(new URL("./index.html", import.meta.url)),
        admin: fileURLToPath(new URL("./ailovecommandcenter/index.html", import.meta.url)),
        forecast: fileURLToPath(new URL("./ailovesystem/index.html", import.meta.url)),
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
      "ailovecommandcenter/src/**/*.test.ts",
      "ailovesystem/src/**/*.test.ts",
      "shared/**/*.test.ts",
    ],
  },
});
