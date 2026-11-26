export class AppError extends Error {
  constructor(message, { statusCode = 500, code = "internal_error" } = {}) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function createNotFoundError(message = "Not found") {
  return new AppError(message, { statusCode: 404, code: "not_found" });
}

export function createBadRequestError(message, code = "bad_request") {
  return new AppError(message, { statusCode: 400, code });
}

export function createUnauthorizedError(
  message = "Unauthorized",
  code = "unauthorized",
) {
  return new AppError(message, { statusCode: 401, code });
}

export function createConflictError(message, code = "conflict") {
  return new AppError(message, { statusCode: 409, code });
}