import { Router } from "express";

import {
  getOrder,
  getOrders,
  postOrder,
} from "../controllers/ordersController.js";
import { postOrderCheckoutSession } from "../controllers/paymentsController.js";
import { optionalAuth } from "../middleware/optionalAuth.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const ordersRouter = Router();

ordersRouter.get("/", requireAuth, asyncHandler(getOrders));
ordersRouter.get("/:orderId", optionalAuth, asyncHandler(getOrder));
ordersRouter.post("/", optionalAuth, asyncHandler(postOrder));
ordersRouter.post(
  "/:orderId/checkout-session",
  optionalAuth,
  asyncHandler(postOrderCheckoutSession),
);

export { ordersRouter };