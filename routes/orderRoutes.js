import { Router } from "express";

import { getOrders, postOrder } from "../controllers/ordersController.js";
import { optionalAuth } from "../middleware/optionalAuth.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const ordersRouter = Router();

ordersRouter.get("/", requireAuth, asyncHandler(getOrders));
ordersRouter.post("/", optionalAuth, asyncHandler(postOrder));

export { ordersRouter };