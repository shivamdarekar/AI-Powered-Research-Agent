import cors from "cors";
import express from "express";

import { researchRouter } from "./routes/research.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN ?? "http://localhost:3000"
    })
  );
  app.use(express.json());

  app.get("/health", (_request, response) => {
    response.json({ ok: true });
  });

  app.use("/api", researchRouter);

  app.use(errorHandler);

  return app;
}