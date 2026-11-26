import { Router } from "express";

import { patchCurrentUser } from "../controllers/usersController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const usersRouter = Router();

usersRouter.patch("/me", requireAuth, asyncHandler(patchCurrentUser));

export { usersRouter };