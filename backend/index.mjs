import cors from "cors";
import express from "express";
import { readStore } from "./lib/store.mjs";
import cartRouter from "./routes/cart.mjs";
import catalogRouter from "./routes/catalog.mjs";
import newsletterRouter from "./routes/newsletter.mjs";
import ordersRouter from "./routes/orders.mjs";
import wishlistRouter from "./routes/wishlist.mjs";

const app = express();
const PORT = Number(process.env.API_PORT || 5000);
const HOST = process.env.API_HOST || "127.0.0.1";

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "aurelia-node-backend",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api", catalogRouter);
app.use("/api/cart", cartRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/newsletter", newsletterRouter);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found" });
});

app.use((err, _req, res, _next) => {
  console.error("[aurelia-api] Error:", err);
  res.status(500).json({ error: "Internal server error" });
});

await readStore();
console.log("[aurelia-api] MongoDB store ready");

app.listen(PORT, HOST, () => {
  console.log(`[aurelia-api] Node.js backend listening on http://${HOST}:${PORT}`);
});
