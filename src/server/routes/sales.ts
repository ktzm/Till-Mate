import { Router } from "express";
import { all, post } from "../loyverse.js";
import { route } from "../http.js";

export const sales = Router();

async function products(storeId: string) {
  return (await all("items")).flatMap(item => item.variants.flatMap((v: any) => {
    const store = v.stores?.find((s: any) => s.store_id === storeId);
    const price = store?.price ?? v.default_price;
    if (store?.available_for_sale === false || price == null) return [];
    const option = [v.option1_value, v.option2_value, v.option3_value].filter(Boolean).join(", ");
    return [{ id: v.variant_id, name: item.item_name + (option ? ` (${option})` : ""), price }];
  }));
}

sales.get("/products", route(async (req, res) => res.json(await products(String(req.query.store)))));

sales.post("/sales", route(async (req, res) => {
  const { storeId, paymentId, customerId, lines } = req.body;
  if (!storeId || !paymentId || !lines?.length) return res.status(400).json({ error: "Sale is incomplete" });
  // Prices come from Loyverse, never from the browser.
  const catalog = new Map((await products(storeId)).map(p => [p.id, p]));
  let total = 0;
  const line_items = lines.map(({ id, qty }: { id: string; qty: number }) => {
    const p = catalog.get(id);
    if (!p || !Number.isInteger(qty) || qty < 1) throw new Error("Invalid item in cart");
    total += p.price * qty;
    return { variant_id: id, quantity: qty, price: p.price };
  });
  const receipt = await post("/receipts", {
    store_id: storeId, line_items, customer_id: customerId || undefined,
    payments: [{ payment_type_id: paymentId, money_amount: Math.round(total * 100) / 100 }],
  });
  res.json({ number: receipt.receipt_number, total: receipt.total_money });
}));
