import { pool } from "../config/database.js";
import { findPaymentByOrderId, insertPayment } from "../data/payments.js";
import {
  findOrderWithLinesById,
  updateOrderStatus,
} from "../data/orders.js";

function deliveryFeeForOrderRow(orderRow) {
  if (orderRow.delivery_mode !== "delivery") {
    return 0;
  }
  return orderRow.area_fee ?? 0;
}

export function computeOrderTotalAmount(orderRow) {
  const lines = Array.isArray(orderRow.lines) ? orderRow.lines : [];
  const subtotal = lines.reduce(
    (sum, line) => sum + line.qty * line.unit_price,
    0,
  );
  return subtotal + deliveryFeeForOrderRow(orderRow);
}

export async function fulfillPaidCheckoutForOrder({
  orderId,
  amountTotal,
  stripePaymentStatus,
}) {
  const orderRow = await findOrderWithLinesById(orderId);
  if (!orderRow) {
    return { handled: false, reason: "order_not_found" };
  }

  if (orderRow.status === "paid") {
    return { handled: true, reason: "already_paid" };
  }

  const existingPayment = await findPaymentByOrderId(orderId);
  if (existingPayment?.status === "paid") {
    return { handled: true, reason: "already_paid" };
  }

  const expectedTotal = computeOrderTotalAmount(orderRow);
  if (amountTotal !== expectedTotal) {
    return { handled: false, reason: "amount_mismatch" };
  }

  const databaseClient = await pool.connect();
  try {
    await databaseClient.query("BEGIN");

    const lockedOrder = await databaseClient.query(
      `SELECT id, status FROM orders WHERE id = $1 FOR UPDATE`,
      [orderId],
    );
    const lockedOrderRow = lockedOrder.rows[0];
    if (!lockedOrderRow) {
      await databaseClient.query("ROLLBACK");
      return { handled: false, reason: "order_not_found" };
    }
    if (lockedOrderRow.status === "paid") {
      await databaseClient.query("COMMIT");
      return { handled: true, reason: "already_paid" };
    }

    await insertPayment(
      {
        orderId,
        amount: amountTotal,
        status: stripePaymentStatus === "paid" ? "paid" : "pending",
        method: "stripe",
      },
      databaseClient,
    );

    await updateOrderStatus(orderId, "paid", databaseClient);

    await databaseClient.query("COMMIT");
    return { handled: true, reason: "fulfilled" };
  } catch (error) {
    await databaseClient.query("ROLLBACK");
    if (error.code === "23505") {
      return { handled: true, reason: "already_paid" };
    }
    throw error;
  } finally {
    databaseClient.release();
  }
}