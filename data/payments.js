import { pool } from "../config/database.js";

export async function findPaymentByOrderId(orderId) {
  const result = await pool.query(
    `SELECT id, order_id, amount, status, method, created_at
     FROM payment
     WHERE order_id = $1`,
    [orderId],
  );
  return result.rows[0] ?? null;
}

export async function insertPayment(
  { orderId, amount, status, method },
  databaseClient = pool,
) {
  const result = await databaseClient.query(
    `INSERT INTO payment (order_id, amount, status, method)
     VALUES ($1, $2, $3, $4)
     RETURNING id, order_id, amount, status, method, created_at`,
    [orderId, amount, status, method],
  );
  return result.rows[0];
}