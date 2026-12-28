import type { RequestHandler } from "express";

export const route = (fn: RequestHandler): RequestHandler => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(e => res.status(502).json({ error: e.message }));
};
