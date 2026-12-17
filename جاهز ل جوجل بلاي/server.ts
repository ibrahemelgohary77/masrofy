import express from "express";
import type { NextFunction, Request, Response } from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true, mode: "local" });
  });

  app.use((req, res, next) => {
    const reqPath = req.path;
    if (
      reqPath === "/" ||
      reqPath === "/index.html" ||
      reqPath === "/sw.js" ||
      reqPath === "/dev-sw.js" ||
      reqPath === "/manifest.webmanifest" ||
      /^\/workbox-[^/]+\.js$/.test(reqPath)
    ) {
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    }
    next();
  });

  const distDir = path.resolve(__dirname, "dist");
  const distIndexFile = path.join(distDir, "index.html");
  const hasDistBuild = fs.existsSync(distIndexFile);
  const isExplicitStart = process.env.npm_lifecycle_event === "start";
  const isProduction =
    process.env.NODE_ENV === "production" ||
    (isExplicitStart && hasDistBuild) ||
    (process.env.NODE_ENV !== "development" && hasDistBuild);

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(distDir, {
        extensions: ["html"],
        setHeaders: (res, filePath) => {
          const baseName = path.basename(filePath);
          if (
            baseName === "index.html" ||
            baseName === "sw.js" ||
            baseName === "manifest.webmanifest" ||
            baseName.startsWith("workbox-")
          ) {
            res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
          }
        },
      }),
    );

    app.get("*", (_req: Request, res: Response) => {
      if (fs.existsSync(distIndexFile)) {
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
        res.sendFile(distIndexFile);
      } else {
        res.status(404).send("Not found");
      }
    });
  }

  const port = resolvePort();
  httpServer.listen(port, "0.0.0.0", () => {
    console.log(`Masrofy local server running on http://0.0.0.0:${port}`);
  });
}

function resolvePort(): number {
  const portFlagIdx = process.argv.indexOf("--port");
  if (portFlagIdx !== -1) {
    const flagPort = Number(process.argv[portFlagIdx + 1]);
    if (Number.isInteger(flagPort) && flagPort > 0) return flagPort;
  }

  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  if (Number.isInteger(envPort) && envPort > 0 && envPort !== nginxPort) {
    return envPort;
  }

  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT);
  if (Number.isInteger(defaultAppPort) && defaultAppPort > 0) {
    return defaultAppPort;
  }

  return 3000;
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
