import bcrypt from "bcrypt";

import {
  createConflictError,
  createNotFoundError,
  createUnauthorizedError,
} from "../errors/AppError.js";
import {
  findUserByEmail,
  findUserById,
  findUserForLoginByEmail,
  insertUser,
  toPublicUser,
} from "../data/users.js";
import { signAccessToken } from "./tokenService.js";

const INVALID_LOGIN_MESSAGE = "Invalid email or password";

const PASSWORD_HASH_ROUNDS = 10;

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export async function registerUser({ name, email, password, address }) {
  const normalizedEmail = normalizeEmail(email);

  const existingUser = await findUserByEmail(normalizedEmail);
  if (existingUser) {
    throw createConflictError("Email already registered", "email_taken");
  }

  const passwordHash = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS);

  const insertedUser = await insertUser({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    address: address?.trim() || null,
  });

  return toPublicUser(insertedUser);
}

export async function loginUser({ email, password }) {
  const normalizedEmail = normalizeEmail(email);
  const userRow = await findUserForLoginByEmail(normalizedEmail);

  if (!userRow) {
    throw createUnauthorizedError(INVALID_LOGIN_MESSAGE, "invalid_credentials");
  }

  const passwordMatches = await bcrypt.compare(password, userRow.password);
  if (!passwordMatches) {
    throw createUnauthorizedError(INVALID_LOGIN_MESSAGE, "invalid_credentials");
  }

  const token = signAccessToken(userRow.id);
  return {
    token,
    user: toPublicUser(userRow),
  };
}

export async function getAuthenticatedUserProfile(userId) {
  const userRow = await findUserById(userId);
  if (!userRow) {
    throw createNotFoundError("User not found");
  }
  return toPublicUser(userRow);
}