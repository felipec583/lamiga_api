import {
  listCatalogProducts,
  listDeliveryAreas,
} from "../services/catalogService.js";
import { listProductsQuerySchema } from "../validation/catalog.schemas.js";

export async function getProducts(request, response) {
  const filters = listProductsQuerySchema.parse(request.query);
  const products = await listCatalogProducts(filters);
  response.status(200).json({ products });
}

export async function getAreas(request, response) {
  const areas = await listDeliveryAreas();
  response.status(200).json({ areas });
}