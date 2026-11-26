import { Router } from "express";

import { postOrder } from "../controllers/ordersController.js";
import { optionalAuth } from "../middleware/optionalAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const ordersRouter = Router();

ordersRouter.post("/", optionalAuth, asyncHandler(postOrder));

export { ordersRouter };