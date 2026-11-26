import { updateAuthenticatedUserProfile } from "../services/userService.js";
import { updateProfileBodySchema } from "../validation/users.schemas.js";

export async function patchCurrentUser(request, response) {
  const profileBody = updateProfileBodySchema.parse(request.body);
  const user = await updateAuthenticatedUserProfile(
    request.authenticatedUserId,
    profileBody,
  );
  response.status(200).json({ user });
}