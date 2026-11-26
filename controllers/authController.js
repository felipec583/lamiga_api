import { registerUser } from "../services/authService.js";
import { registerBodySchema } from "../validation/auth.schemas.js";

export async function register(request, response) {
  const body = registerBodySchema.parse(request.body);
  const user = await registerUser(body);
  response.status(201).json({ user });
}