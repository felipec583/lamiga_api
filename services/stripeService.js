import Stripe from "stripe";

import { env } from "../config/env.js";
import { findOrderWithLinesById } from "../data/orders.js";
import {
  createBadRequestError,
  createNotFoundError,
  createUnauthorizedError,
} from "../errors/AppError.js";
import { computeOrderTotalAmount } from "./paymentService.js";
import { buildStripeCheckoutRedirectUrls } from "./stripeCheckoutUrls.js";

let stripeClient;

function getStripeClient() {
  if (!stripeClient) {
    stripeClient = new Stripe(env.stripeSecretKey);
  }
  return stripeClient;
}

function assertCallerMayPayForOrder(orderRow, authenticatedUserId) {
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
  }
}

export async function createCheckoutSessionForOrder(
  orderId,
  authenticatedUserId,
  { mobileClient = false } = {},
) {
  const orderRow = await findOrderWithLinesById(orderId);
  if (!orderRow) {
    throw createNotFoundError("Order not found");
  }

  if (orderRow.status !== "pending") {
    throw createBadRequestError(
      "Only pending orders can start checkout",
      "order_not_pending",
    );
  }

  assertCallerMayPayForOrder(orderRow, authenticatedUserId);

  const orderTotal = computeOrderTotalAmount(orderRow);
  if (orderTotal <= 0) {
    throw createBadRequestError("Invalid order total", "invalid_order_total");
  }

  const { successUrl, cancelUrl } = buildStripeCheckoutRedirectUrls({
    successBaseUrl: env.stripeCheckoutSuccessUrl,
    cancelBaseUrl: env.stripeCheckoutCancelUrl,
    orderId,
    mobileClient,
  });

  const checkoutSession = await getStripeClient().checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "clp",
          unit_amount: orderTotal,
          product_data: {
            name: `Pedido La Miga #${orderId}`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      order_id: String(orderId),
    },
    client_reference_id: String(orderId),
    success_url: successUrl,
    cancel_url: cancelUrl,
  });

  if (!checkoutSession.url) {
    throw createBadRequestError(
      "Stripe did not return a checkout URL",
      "stripe_checkout_failed",
    );
  }

  return {
    checkoutUrl: checkoutSession.url,
    stripeCheckoutSessionId: checkoutSession.id,
    orderId,
    amount: orderTotal,
  };
}

export function constructStripeWebhookEvent(rawBody, signatureHeader) {
  if (!env.stripeWebhookSecret) {
    throw createBadRequestError(
      "Stripe webhook secret is not configured",
      "webhook_not_configured",
    );
  }

  return getStripeClient().webhooks.constructEvent(
    rawBody,
    signatureHeader,
    env.stripeWebhookSecret,
  );
}