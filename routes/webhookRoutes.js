import { Router } from "express";

import { postStripeWebhook } from "../controllers/stripeWebhookController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const stripeWebhookRouter = Router();

stripeWebhookRouter.post("/", asyncHandler(postStripeWebhook));

export { stripeWebhookRouter };