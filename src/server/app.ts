import express from "express";
import { resources } from "./routes/resources.js";
import { items } from "./routes/items.js";
import { sales } from "./routes/sales.js";

const app = express();
app.use(express.json());
app.use("/api", resources, items, sales);
app.use(express.static("dist"));
app.listen(3000, "127.0.0.1", () => console.log("TillMate on http://localhost:3000"));
