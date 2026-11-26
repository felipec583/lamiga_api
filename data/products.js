import { pool } from "../config/database.js";

export async function listProducts({ category, maxPrice } = {}) {
  const conditions = [];
  const values = [];

  if (category) {
    values.push(category);
    conditions.push(`category = $${values.length}`);
  }

  if (maxPrice !== undefined && maxPrice > 0) {
    values.push(maxPrice);
    conditions.push(`price <= $${values.length}`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT id, name, category, price, stock
     FROM product
     ${whereClause}
     ORDER BY id`,
    values,
  );

  return result.rows;
}