import { Router } from "express";

import { register } from "../controllers/authController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const authRouter = Router();

authRouter.post("/register", asyncHandler(register));

export { authRouter };