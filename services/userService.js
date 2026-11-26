import { createNotFoundError } from "../errors/AppError.js";
import { toPublicUser, updateUserProfile } from "../data/users.js";

export async function updateAuthenticatedUserProfile(
  authenticatedUserId,
  profileBody,
) {
  const profileUpdates = {};

  if (profileBody.name !== undefined) {
    profileUpdates.name = profileBody.name.trim();
  }

  if (profileBody.address !== undefined) {
    profileUpdates.address =
      profileBody.address === null ? null : profileBody.address.trim() || null;
  }

  const updatedUserRow = await updateUserProfile(
    authenticatedUserId,
    profileUpdates,
  );

  if (!updatedUserRow) {
    throw createNotFoundError("User not found");
  }

  return toPublicUser(updatedUserRow);
}