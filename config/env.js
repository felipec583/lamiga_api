import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { resolve } from "node:path";

const dotEnvPath = resolve(process.cwd(), ".env");
if (existsSync(dotEnvPath)) {
  loadEnvFile(dotEnvPath);
}

function requiredEnvironmentVariable(variableName) {
  const value = process.env[variableName];
  if (!value) {
    throw new Error(`Missing required environment variable: ${variableName}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: requiredEnvironmentVariable("DATABASE_URL"),
  jwtSecret: requiredEnvironmentVariable("JWT_SECRET"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  corsOrigin: process.env.CORS_ORIGIN,
  stripeSecretKey: requiredEnvironmentVariable("STRIPE_SECRET_KEY"),
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  stripeCheckoutSuccessUrl: requiredEnvironmentVariable(
    "STRIPE_CHECKOUT_SUCCESS_URL",
  ),
  stripeCheckoutCancelUrl: requiredEnvironmentVariable(
    "STRIPE_CHECKOUT_CANCEL_URL",
  ),
};