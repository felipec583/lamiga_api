import { loadEnvFile } from "node:process";

loadEnvFile();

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
};