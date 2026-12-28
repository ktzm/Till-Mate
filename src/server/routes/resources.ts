import { Router } from "express";
import { all, loyverse, post } from "../loyverse.js";
import { route } from "../http.js";

const LIST = new Set(["items", "categories", "modifiers", "discounts", "taxes", "payment_types", "stores",
  "employees", "customers", "pos_devices", "shifts", "receipts"]);
const DELETE = new Set(["categories", "modifiers", "discounts", "customers"]);
const CREATE = new Set(["categories", "customers"]);
const allowed = (set: Set<string>, name: string) => { if (!set.has(name)) throw new Error("Not allowed"); };

export const resources = Router();
resources.get("/merchant", route(async (_req, res) => res.json(await loyverse("/merchant"))));
resources.get("/list/:resource", route(async (req, res) => {
  allowed(LIST, req.params.resource);
  res.json(await all(req.params.resource, req.query as unknown as Record<string, string>));
}));
resources.post("/list/:resource", route(async (req, res) => {
  allowed(CREATE, req.params.resource);
  res.json(await post(`/${req.params.resource}`, req.body));
}));
resources.delete("/list/:resource/:id", route(async (req, res) => {
  allowed(DELETE, req.params.resource);
  res.json(await loyverse(`/${req.params.resource}/${encodeURIComponent(req.params.id)}`, { method: "DELETE" }));
}));
