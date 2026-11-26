import { createOrder } from "../services/orderService.js";
import { createOrderBodySchema } from "../validation/orders.schemas.js";

export async function postOrder(request, response) {
  const orderBody = createOrderBodySchema.parse(request.body);
  const order = await createOrder(orderBody, request.authenticatedUserId);
  response.status(201).json({ order });
}