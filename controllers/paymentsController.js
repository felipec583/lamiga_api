import { createCheckoutSessionForOrder } from "../services/stripeService.js";
import { orderIdRouteParamSchema } from "../validation/payments.schemas.js";

export async function postOrderCheckoutSession(request, response) {
  const { orderId } = orderIdRouteParamSchema.parse(request.params);
  const checkoutResult = await createCheckoutSessionForOrder(
    orderId,
    request.authenticatedUserId,
  );
  response.status(200).json(checkoutResult);
}