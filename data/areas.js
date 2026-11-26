import { pool } from "../config/database.js";

export async function listAreas() {
  const result = await pool.query(
    `SELECT id, name, fee FROM area ORDER BY id`,
  );
  return result.rows;
}