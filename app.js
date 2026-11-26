import express from "express";
import cors from "cors";

import { env } from "./config/env.js";
import { notFound } from "./errors/AppError.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { healthRouter } from "./routes/healthRoutes.js";

const app = express();

app.use(requestLogger);
app.use(express.json());

if (env.corsOrigin) {
  app.use(
    cors({
      origin: env.corsOrigin,
      methods: ["GET", "POST", "PATCH", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );
}

app.use("/health", healthRouter);

app.use((request, response, next) => {
  next(notFound(`No route for ${request.method} ${request.path}`));
});

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`API listening on port ${env.port}`);
});