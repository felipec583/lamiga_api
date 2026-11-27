import { AppError, createBadRequestError } from "../errors/AppError.js";
import { fulfillPaidCheckoutForOrder } from "../services/paymentService.js";
import { constructStripeWebhookEvent } from "../services/stripeService.js";

function resolveOrderIdFromCheckoutSession(session) {
  const metadataOrderId = session.metadata?.order_id;
  if (metadataOrderId) {
    const parsedMetadataId = Number.parseInt(metadataOrderId, 10);
    if (Number.isInteger(parsedMetadataId) && parsedMetadataId > 0) {
      return parsedMetadataId;
    }
  }

  if (session.client_reference_id) {
    const parsedReferenceId = Number.parseInt(session.client_reference_id, 10);
    if (Number.isInteger(parsedReferenceId) && parsedReferenceId > 0) {
      return parsedReferenceId;
    }
  }

  return null;
}

export async function postStripeWebhook(request, response) {
  const signatureHeader = request.headers["stripe-signature"];
  if (!signatureHeader) {
    throw createBadRequestError(
      "Missing Stripe signature header",
      "missing_stripe_signature",
    );
  }

  let stripeEvent;
  try {
    stripeEvent = constructStripeWebhookEvent(request.body, signatureHeader);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    response.status(400).send("Webhook signature verification failed");
    return;
  }

  if (stripeEvent.type === "checkout.session.completed") {
    const checkoutSession = stripeEvent.data.object;
    const orderId = resolveOrderIdFromCheckoutSession(checkoutSession);

    if (!orderId) {
      response.status(400).send("Missing order id on checkout session");
      return;
    }

    const paymentStatus = checkoutSession.payment_status ?? "unpaid";
    const amountTotal = checkoutSession.amount_total ?? 0;

    if (paymentStatus !== "paid" && paymentStatus !== "no_payment_required") {
      response.status(200).send("Checkout completed without paid status");
      return;
    }

    const fulfillResult = await fulfillPaidCheckoutForOrder({
      orderId,
      amountTotal,
      stripePaymentStatus: "paid",
    });

    if (fulfillResult.reason === "amount_mismatch") {
      response.status(400).send("Payment amount does not match order");
      return;
    }

    if (fulfillResult.reason === "order_not_found") {
      response.status(404).send("Order not found");
      return;
    }
  }

  response.status(200).json({ received: true });
}