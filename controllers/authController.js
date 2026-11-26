import {
  getAuthenticatedUserProfile,
  loginUser,
  registerUser,
} from "../services/authService.js";
import {
  loginBodySchema,
  registerBodySchema,
} from "../validation/auth.schemas.js";

export async function register(request, response) {
  const body = registerBodySchema.parse(request.body);
  const user = await registerUser(body);
  response.status(201).json({ user });
}

export async function login(request, response) {
  const body = loginBodySchema.parse(request.body);
  const loginResult = await loginUser(body);
  response.status(200).json(loginResult);
}

export async function getCurrentUser(request, response) {
  const user = await getAuthenticatedUserProfile(request.authenticatedUserId);
  response.status(200).json({ user });
}