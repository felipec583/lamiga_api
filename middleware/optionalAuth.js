import { createUnauthorizedError } from "../errors/AppError.js";
import { verifyAccessToken } from "../services/tokenService.js";

export function optionalAuth(request, response, next) {
  const authorizationHeader = request.headers.authorization;
  if (!authorizationHeader) {
    next();
    return;
  }

  if (!authorizationHeader.startsWith("Bearer ")) {
    next(
      createUnauthorizedError(
        "Missing or invalid authorization header",
        "missing_token",
      ),
    );
    return;
  }

  const token = authorizationHeader.slice("Bearer ".length).trim();
  if (!token) {
    next(createUnauthorizedError("Missing bearer token", "missing_token"));
    return;
  }

  try {
    request.authenticatedUserId = verifyAccessToken(token);
    next();
  } catch (error) {
    next(error);
  }
}