import {
  createOrder,
  getOrderById,
  listOrdersForAuthenticatedUser,
} from "../services/orderService.js";
import {
  createOrderBodySchema,
  getOrderQuerySchema,
  listOrdersQuerySchema,
  orderIdRouteParamSchema,
} from "../validation/orders.schemas.js";

export async function getOrder(request, response) {
  const { orderId } = orderIdRouteParamSchema.parse(request.params);
  const query = getOrderQuerySchema.parse(request.query);
  const order = await getOrderById(
    orderId,
    request.authenticatedUserId,
    query.guest_email,
  );
  response.status(200).json({ order });
}

export async function getOrders(request, response) {
  const query = listOrdersQuerySchema.parse(request.query);
  const orders = await listOrdersForAuthenticatedUser(
    request.authenticatedUserId,
    query,
  );
  response.status(200).json({ orders });
}

export async function postOrder(request, response) {
  const orderBody = createOrderBodySchema.parse(request.body);
  const order = await createOrder(orderBody, request.authenticatedUserId);
  response.status(201).json({ order });
}