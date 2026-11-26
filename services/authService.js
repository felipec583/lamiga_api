import bcrypt from "bcrypt";

import { createConflictError } from "../errors/AppError.js";
import { findUserByEmail, insertUser, toPublicUser } from "../data/users.js";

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