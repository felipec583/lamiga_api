export class AppError extends Error {
  constructor(message, { statusCode = 500, code = "internal_error" } = {}) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function notFound(message = "Not found") {
  return new AppError(message, { statusCode: 404, code: "not_found" });
}

export function badRequest(message, code = "bad_request") {
  return new AppError(message, { statusCode: 400, code });
}

export function unauthorized(message = "Unauthorized", code = "unauthorized") {
  return new AppError(message, { statusCode: 401, code });
}

export function conflict(message, code = "conflict") {
  return new AppError(message, { statusCode: 409, code });
}