import { pool } from "../config/database.js";

export async function listOrdersWithLinesByUserId(userId, limit) {
  const result = await pool.query(
    `SELECT
       o.id,
       o.status,
       o.delivery_mode,
       o.address,
       o.id_area,
       o.created_at,
       a.fee AS area_fee,
       COALESCE(
         JSON_AGG(
           JSON_BUILD_OBJECT(
             'product_id', op.product_id,
             'qty', op.qty,
             'unit_price', op.unit_price
           )
           ORDER BY op.product_id
         ) FILTER (WHERE op.product_id IS NOT NULL),
         '[]'
       ) AS lines
     FROM orders o
     LEFT JOIN order_product op ON op.order_id = o.id
     LEFT JOIN area a ON a.id = o.id_area
     WHERE o.user_id = $1
     GROUP BY
       o.id,
       o.status,
       o.delivery_mode,
       o.address,
       o.id_area,
       o.created_at,
       a.fee
     ORDER BY o.created_at DESC
     LIMIT $2`,
    [userId, limit],
  );

  return result.rows;
}

export async function findOrderWithLinesById(orderId) {
  const result = await pool.query(
    `SELECT
       o.id,
       o.user_id,
       o.guest_email,
       o.status,
       o.delivery_mode,
       o.address,
       o.id_area,
       o.created_at,
       a.fee AS area_fee,
       COALESCE(
         JSON_AGG(
           JSON_BUILD_OBJECT(
             'product_id', op.product_id,
             'qty', op.qty,
             'unit_price', op.unit_price
           )
           ORDER BY op.product_id
         ) FILTER (WHERE op.product_id IS NOT NULL),
         '[]'
       ) AS lines
     FROM orders o
     LEFT JOIN order_product op ON op.order_id = o.id
     LEFT JOIN area a ON a.id = o.id_area
     WHERE o.id = $1
     GROUP BY
       o.id,
       o.user_id,
       o.guest_email,
       o.status,
       o.delivery_mode,
       o.address,
       o.id_area,
       o.created_at,
       a.fee`,
    [orderId],
  );

  return result.rows[0] ?? null;
}

export async function updateOrderStatus(orderId, status, databaseClient = pool) {
  const result = await databaseClient.query(
    `UPDATE orders
     SET status = $2
     WHERE id = $1
     RETURNING id, status`,
    [orderId, status],
  );
  return result.rows[0] ?? null;
}