import { createCheckoutSessionForOrder } from "../services/stripeService.js";
import {
  checkoutSessionBodySchema,
  orderIdRouteParamSchema,
} from "../validation/payments.schemas.js";

export async function postOrderCheckoutSession(request, response) {
  const { orderId } = orderIdRouteParamSchema.parse(request.params);
  const { client } = checkoutSessionBodySchema.parse(request.body ?? {});
  const checkoutResult = await createCheckoutSessionForOrder(
    orderId,
    request.authenticatedUserId,
    { mobileClient: client === "mobile" },
  );
  response.status(200).json(checkoutResult);
}