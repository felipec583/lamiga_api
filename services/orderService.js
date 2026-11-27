import { pool } from "../config/database.js";
import {
  findOrderWithLinesById,
  listOrdersWithLinesByUserId,
} from "../data/orders.js";
import {
  createBadRequestError,
  createConflictError,
  createNotFoundError,
  createUnauthorizedError,
} from "../errors/AppError.js";

function normalizeGuestEmail(email) {
  return email.trim().toLowerCase();
}

function validateCheckoutIdentity(authenticatedUserId, guestEmail) {
  if (authenticatedUserId) {
    if (guestEmail) {
      throw createBadRequestError(
        "guest_email must not be sent when authenticated",
        "guest_email_forbidden",
      );
    }
    return;
  }

  if (!guestEmail) {
    throw createBadRequestError(
      "guest_email is required for guest checkout",
      "guest_email_required",
    );
  }
}

function mergeOrderLineItems(items) {
  const quantityByProductId = new Map();

  for (const item of items) {
    const existingQuantity = quantityByProductId.get(item.product_id) ?? 0;
    quantityByProductId.set(item.product_id, existingQuantity + item.qty);
  }

  return [...quantityByProductId.entries()].map(([product_id, qty]) => ({
    product_id,
    qty,
  }));
}

function summarizeOrderLines(lines) {
  const normalizedLines = lines.map((line) => ({
    product_id: line.product_id,
    qty: line.qty,
    unit_price: line.unit_price,
  }));
  const subtotal = normalizedLines.reduce(
    (sum, line) => sum + line.qty * line.unit_price,
    0,
  );
  return { lines: normalizedLines, subtotal };
}

function buildOrderSummary(orderRow, lines, deliveryFee) {
  const { lines: normalizedLines, subtotal } = summarizeOrderLines(lines);
  return {
    id: orderRow.id,
    status: orderRow.status,
    delivery_mode: orderRow.delivery_mode,
    address: orderRow.address,
    id_area: orderRow.id_area,
    created_at: orderRow.created_at,
    lines: normalizedLines,
    subtotal,
    delivery_fee: deliveryFee,
    total: subtotal + deliveryFee,
  };
}

function buildCreatedOrderResponse(orderRow, lines, subtotal, deliveryFee) {
  return buildOrderSummary(orderRow, lines, deliveryFee);
}

function deliveryFeeForOrderRow(orderRow) {
  if (orderRow.delivery_mode !== "delivery") {
    return 0;
  }
  return orderRow.area_fee ?? 0;
}

function assertCallerMayReadOrder(orderRow, authenticatedUserId, guestEmail) {
  if (orderRow.user_id) {
    if (!authenticatedUserId) {
      throw createUnauthorizedError(
        "Bearer token required for this order",
        "missing_token",
      );
    }
    if (authenticatedUserId !== orderRow.user_id) {
      throw createUnauthorizedError(
        "This order belongs to another user",
        "forbidden_order",
      );
    }
    return;
  }

  if (!guestEmail) {
    throw createBadRequestError(
      "guest_email is required for guest order lookup",
      "guest_email_required",
    );
  }

  if (
    normalizeGuestEmail(guestEmail) !==
    normalizeGuestEmail(orderRow.guest_email ?? "")
  ) {
    throw createUnauthorizedError(
      "This order does not match the provided guest email",
      "forbidden_order",
    );
  }
}

export async function getOrderById(orderId, authenticatedUserId, guestEmail) {
  const orderRow = await findOrderWithLinesById(orderId);
  if (!orderRow) {
    throw createNotFoundError("Order not found");
  }

  assertCallerMayReadOrder(orderRow, authenticatedUserId, guestEmail);

  return buildOrderSummary(
    orderRow,
    orderRow.lines,
    deliveryFeeForOrderRow(orderRow),
  );
}

export async function listOrdersForAuthenticatedUser(authenticatedUserId, {
  limit,
}) {
  const orderRows = await listOrdersWithLinesByUserId(
    authenticatedUserId,
    limit,
  );

  return orderRows.map((orderRow) =>
    buildOrderSummary(
      orderRow,
      orderRow.lines,
      deliveryFeeForOrderRow(orderRow),
    ),
  );
}

export async function createOrder(orderBody, authenticatedUserId) {
  validateCheckoutIdentity(authenticatedUserId, orderBody.guest_email);

  const mergedItems = mergeOrderLineItems(orderBody.items);
  const productIds = mergedItems.map((item) => item.product_id);

  const databaseClient = await pool.connect();

  try {
    await databaseClient.query("BEGIN");

    const lockedProductsResult = await databaseClient.query(
      `SELECT id, price, stock
       FROM product
       WHERE id = ANY($1::int[])
       FOR UPDATE`,
      [productIds],
    );

    const productById = new Map(
      lockedProductsResult.rows.map((productRow) => [productRow.id, productRow]),
    );

    const orderLines = [];

    for (const item of mergedItems) {
      const productRow = productById.get(item.product_id);
      if (!productRow) {
        throw createNotFoundError(`Product ${item.product_id} not found`);
      }
      if (item.qty > productRow.stock) {
        throw createConflictError(
          "Insufficient stock for one or more products",
          "insufficient_stock",
        );
      }
      orderLines.push({
        product_id: item.product_id,
        qty: item.qty,
        unit_price: productRow.price,
      });
    }

    let deliveryFee = 0;
    let orderAreaId = null;
    let orderAddress = null;

    if (orderBody.delivery_mode === "delivery") {
      const areaResult = await databaseClient.query(
        `SELECT id, fee FROM area WHERE id = $1`,
        [orderBody.id_area],
      );
      const areaRow = areaResult.rows[0];
      if (!areaRow) {
        throw createNotFoundError("Delivery area not found");
      }
      deliveryFee = areaRow.fee;
      orderAreaId = orderBody.id_area;
      orderAddress = orderBody.address.trim();
    }

    const orderUserId = authenticatedUserId ?? null;
    const orderGuestEmail = authenticatedUserId
      ? null
      : normalizeGuestEmail(orderBody.guest_email);

    const subtotal = orderLines.reduce(
      (sum, line) => sum + line.qty * line.unit_price,
      0,
    );

    const insertedOrderResult = await databaseClient.query(
      `INSERT INTO orders (user_id, guest_email, delivery_mode, address, id_area, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING id, status, delivery_mode, address, id_area, created_at`,
      [
        orderUserId,
        orderGuestEmail,
        orderBody.delivery_mode,
        orderAddress,
        orderAreaId,
      ],
    );

    const insertedOrderRow = insertedOrderResult.rows[0];

    for (const line of orderLines) {
      await databaseClient.query(
        `INSERT INTO order_product (order_id, product_id, qty, unit_price)
         VALUES ($1, $2, $3, $4)`,
        [insertedOrderRow.id, line.product_id, line.qty, line.unit_price],
      );

      const stockUpdateResult = await databaseClient.query(
        `UPDATE product
         SET stock = stock - $1
         WHERE id = $2 AND stock >= $1`,
        [line.qty, line.product_id],
      );

      if (stockUpdateResult.rowCount === 0) {
        throw createConflictError(
          "Insufficient stock for one or more products",
          "insufficient_stock",
        );
      }
    }

    await databaseClient.query("COMMIT");

    return buildCreatedOrderResponse(
      insertedOrderRow,
      orderLines,
      subtotal,
      deliveryFee,
    );
  } catch (error) {
    await databaseClient.query("ROLLBACK");
    throw error;
  } finally {
    databaseClient.release();
  }
}