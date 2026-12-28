import { Router } from "express";
import { all, loyverse, post } from "../loyverse.js";
import { route } from "../http.js";

export const items = Router();

items.get("/items", route(async (req, res) => {
  const storeId = String(req.query.store);
  const [list, levels] = await Promise.all([all("items"), all("inventory", { store_ids: storeId }, "inventory_levels")]);
  const stock = new Map(levels.map(l => [l.variant_id, l.in_stock]));
  res.json(list.flatMap(item => item.variants.map((v: any) => ({
    itemId: item.id, variantId: v.variant_id, name: item.item_name, option: v.option1_value || "",
    categoryId: item.category_id || "",
    price: v.stores?.find((s: any) => s.store_id === storeId)?.price ?? v.default_price,
    stock: item.track_stock ? stock.get(v.variant_id) ?? 0 : "",
  }))));
}));

// Create when there is no itemId, otherwise update. The item is read first so fields
// this screen does not show are sent back unchanged.
items.post("/items", route(async (req, res) => {
  const { itemId, variantId, storeId, name, price, categoryId, stock } = req.body;
  const amount = price === "" ? null : Number(price);
  if (!name || (amount !== null && !(amount >= 0))) throw new Error("Enter a name and a valid price");
  const item = itemId ? await loyverse(`/items/${encodeURIComponent(itemId)}`) : { variants: [{}] };
  item.item_name = name;
  item.category_id = categoryId || null;
  if (stock !== "") item.track_stock = true;
  const variant = itemId ? item.variants.find((v: any) => v.variant_id === variantId) : item.variants[0];
  if (amount !== null) {
    variant.default_pricing_type = "FIXED";
    variant.default_price = amount;
    const store = variant.stores?.find((s: any) => s.store_id === storeId);
    if (store) Object.assign(store, { pricing_type: "FIXED", price: amount });
  }
  const saved = await post("/items", item);
  if (stock !== "") {
    await post("/inventory", { inventory_levels: [{
      variant_id: variantId || saved.variants[0].variant_id, store_id: storeId, stock_after: Number(stock) }] });
  }
  res.json({ ok: true });
}));

items.delete("/items/:id", route(async (req, res) =>
  res.json(await loyverse(`/items/${encodeURIComponent(req.params.id)}`, { method: "DELETE" }))));
