import { listAreas } from "../data/areas.js";
import { listProducts } from "../data/products.js";

export async function listCatalogProducts(filters) {
  return listProducts(filters);
}

export async function listDeliveryAreas() {
  return listAreas();
}