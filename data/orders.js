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