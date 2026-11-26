import { Router } from "express";

import { getAreas, getProducts } from "../controllers/catalogController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const productsRouter = Router();
const areasRouter = Router();

productsRouter.get("/", asyncHandler(getProducts));
areasRouter.get("/", asyncHandler(getAreas));

export { areasRouter, productsRouter };