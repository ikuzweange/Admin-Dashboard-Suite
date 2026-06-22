import express, { type Express, type Request, type Response } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import path from "path";
import fs from "fs";
import router from "./routes/index.js";
import { logger } from "./lib/logger.js";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

// Serve built frontend in production
if (process.env["NODE_ENV"] === "production") {
  // From dist/index.mjs → ../../camellia/dist/public
  const staticDir = path.resolve(
    path.dirname(new URL(import.meta.url).pathname),
    "../../camellia/dist/public",
  );

  if (fs.existsSync(staticDir)) {
    app.use(express.static(staticDir));

    // SPA fallback — serve index.html for any non-API route
    app.get(/^(?!\/api).*$/, (_req: Request, res: Response) => {
      res.sendFile(path.join(staticDir, "index.html"));
    });

    logger.info({ staticDir }, "Serving frontend static files");
  } else {
    logger.warn({ staticDir }, "Frontend dist not found — skipping static serving");
  }
}

export default app;
