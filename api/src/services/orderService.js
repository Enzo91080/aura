/** * @file orderService.js 
 * @description Service layer for managing orders. 
 * Provides creation, retrieval, and status update functionalities. 
 * Includes product snapshotting and total calculation. 
 *  @module services/orderService 
*/
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { HttpError } from "../utils/httpError.js";


/**
* Create a new order.
* Validates that all products exist and are available,
* snapshots product data, calculates total, and saves the order.
* @async
* @function createOrder
* @param {Object} params - Order parameters.
* @param {string} params.tableNumber - Table number for the order.
* @param {Array<{ productId: string, qty: number }>} params.items - Array of items with productId and quantity.
* @param {string} [params.note] - Optional note for the order.
* @returns {Promise<Order>} The created order document.
* @throws {HttpError} Throws 400 if items are missing, product unavailable, or quantity invalid.
*/
export async function createOrder({ tableNumber, items, note }) {
  if (!items?.length) throw new HttpError(400, "Le panier est vide");

  const productIds = items.map(i => i.productId);
  const products = await Product.find({ _id: { $in: productIds }, isAvailable: true });
  const byId = new Map(products.map(p => [p._id.toString(), p]));

  const snapshotItems = [];
  let totalCents = 0;

  for (const item of items) {
    const p = byId.get(String(item.productId));
    if (!p) throw new HttpError(400, "Produit indisponible ou introuvable", { productId: item.productId });

    const qty = Number(item.qty);
    if (!Number.isFinite(qty) || qty < 1) throw new HttpError(400, "Quantité invalide");

    snapshotItems.push({
      productId: p._id,
      name: p.name,
      unitPriceCents: p.priceCents,
      qty
    });

    totalCents += p.priceCents * qty;
  }

  const order = await Order.create({
    tableNumber,
    items: snapshotItems,
    totalCents,
    note: note || ""
  });

  return order;
}

/**
* List orders with optional status filtering.
* @async
* @function listOrders
* @param {Object} params - Query parameters.
* @param {string} [params.status] - Optional order status to filter by.
* @returns {Promise<Order[]>} List of orders matching the query, limited to 200, sorted by creation date descending.
*/
export async function listOrders({ status }) {
  const query = {};
  if (status) query.status = status;
  return Order.find(query).sort({ createdAt: -1 }).limit(200);
}

/**
* Retrieve a single order by its ID.
* @async
* @function getOrder
* @param {string} id - Order ID.
* @returns {Promise<Order>} The order document.
* @throws {HttpError} Throws 404 if the order is not found.
*/
export async function getOrder(id) {
  const order = await Order.findById(id);
  if (!order) throw new HttpError(404, "Commande introuvable");
  return order;
}

/**
* Update the status of an existing order.
* @async
* @function updateOrderStatus
* @param {string} id - Order ID.
* @param {'NEW'|'PREPARING'|'READY'|'SERVED'|'CANCELLED'} status - New status.
* @returns {Promise<Order>} The updated order document.
* @throws {HttpError} Throws 404 if the order is not found.
*/
export async function updateOrderStatus(id, status) {
  const updated = await Order.findByIdAndUpdate(
    id,
    { status },
    { new: true }
  );
  if (!updated) throw new HttpError(404, "Commande introuvable");
  return updated;
}
