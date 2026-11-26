import { pool } from "../config/database.js";

const publicUserColumns =
  "id, name, email, address, created_at";

export async function findUserByEmail(email) {
  const result = await pool.query(
    `SELECT id FROM users WHERE email = $1`,
    [email],
  );
  return result.rows[0] ?? null;
}

export async function findUserForLoginByEmail(email) {
  const result = await pool.query(
    `SELECT id, name, email, password, address, created_at
     FROM users WHERE email = $1`,
    [email],
  );
  return result.rows[0] ?? null;
}

export async function findUserById(userId) {
  const result = await pool.query(
    `SELECT ${publicUserColumns} FROM users WHERE id = $1`,
    [userId],
  );
  return result.rows[0] ?? null;
}

export async function insertUser({ name, email, passwordHash, address }) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password, address)
     VALUES ($1, $2, $3, $4)
     RETURNING ${publicUserColumns}`,
    [name, email, passwordHash, address ?? null],
  );
  return result.rows[0];
}

export function toPublicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    address: row.address,
    created_at: row.created_at,
  };
}

export async function updateUserProfile(userId, { name, address }) {
  const setClauses = [];
  const queryValues = [];

  if (name !== undefined) {
    queryValues.push(name);
    setClauses.push(`name = $${queryValues.length}`);
  }

  if (address !== undefined) {
    queryValues.push(address);
    setClauses.push(`address = $${queryValues.length}`);
  }

  queryValues.push(userId);

  const result = await pool.query(
    `UPDATE users
     SET ${setClauses.join(", ")}
     WHERE id = $${queryValues.length}
     RETURNING ${publicUserColumns}`,
    queryValues,
  );

  return result.rows[0] ?? null;
}