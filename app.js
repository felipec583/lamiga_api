import express from "express";
import cors from "cors";

import { env } from "./config/env.js";
import { createNotFoundError } from "./errors/AppError.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { authRouter } from "./routes/authRoutes.js";
import { areasRouter, productsRouter } from "./routes/catalogRoutes.js";
import { healthRouter } from "./routes/healthRoutes.js";
import { ordersRouter } from "./routes/orderRoutes.js";
import { usersRouter } from "./routes/usersRoutes.js";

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
app.use("/auth", authRouter);
app.use("/products", productsRouter);
app.use("/areas", areasRouter);
app.use("/orders", ordersRouter);
app.use("/users", usersRouter);

app.use((request, response, next) => {
  next(
    createNotFoundError(`No route for ${request.method} ${request.path}`),
  );
});

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`API listening on port ${env.port}`);
});