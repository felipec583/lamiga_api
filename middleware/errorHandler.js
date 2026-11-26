import { ZodError } from "zod";

import { AppError } from "../errors/AppError.js";
import { env } from "../config/env.js";

function mapPostgresError(error) {
  switch (error.code) {
    case "23505":
      return {
        statusCode: 409,
        body: { error: "conflict", message: "Resource already exists" },
      };
    case "23503":
      return {
        statusCode: 400,
        body: { error: "invalid_reference", message: "Invalid related resource" },
      };
    case "23514":
      return {
        statusCode: 400,
        body: { error: "constraint_violation", message: "Invalid data for database rules" },
      };
    default:
      return null;
  }
}

export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({
      error: "validation_failed",
      issues: error.issues,
    });
    return;
  }

  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: error.code,
      message: error.message,
    });
    return;
  }

  const postgresResponse = mapPostgresError(error);
  if (postgresResponse) {
    response.status(postgresResponse.statusCode).json(postgresResponse.body);
    return;
  }

  if (env.nodeEnv !== "production") {
    console.error(error);
  } else {
    console.error(error.message);
  }

  response.status(500).json({
    error: "internal_error",
    message: "Internal server error",
  });
}