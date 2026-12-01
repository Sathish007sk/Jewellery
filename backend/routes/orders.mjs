import crypto from "node:crypto";
import { Router } from "express";
import { getSessionId, mutateStore, readStore } from "../lib/store.mjs";

const router = Router();
const FREE_SHIPPING_THRESHOLD = 100;
const STANDARD_SHIPPING_FEE = 12;

router.get("/", async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const store = await readStore();
    const orders = store.orders.filter((o) => o.sessionId === sessionId);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const { customerName, customerEmail, shippingAddress } = req.body ?? {};

    if (
      typeof customerName !== "string" ||
      customerName.trim().length < 2 ||
      typeof customerEmail !== "string" ||
      !customerEmail.includes("@") ||
      typeof shippingAddress !== "string" ||
      shippingAddress.trim().length < 5
    ) {
      return res.status(400).json({
        error:
          "Please provide customerName, a valid customerEmail, and shippingAddress.",
      });
    }

    const result = await mutateStore((store) => {
      const cartEntries = store.carts[sessionId] ?? [];
      if (cartEntries.length === 0) {
        return { emptyCart: true };
      }

      const items = [];
      for (const entry of cartEntries) {
        const product = store.products.find((p) => p.id === entry.productId);
        if (product && entry.quantity > 0) {
          items.push({
            productId: product.id,
            name: product.name,
            unitPrice: product.price,
            quantity: entry.quantity,
            lineTotal: Number((product.price * entry.quantity).toFixed(2)),
          });
        }
      }

      if (items.length === 0) {
        return { emptyCart: true };
      }

      const subtotal = Number(
        items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
      );
      const shipping =
        subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
      const total = Number((subtotal + shipping).toFixed(2));

      const orderNumber = `AUR-${crypto
        .randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

      const order = {
        id: orderNumber,
        sessionId,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        shippingAddress: shippingAddress.trim(),
        items,
        subtotal,
        shipping,
        total,
        status: "confirmed",
        createdAt: new Date().toISOString(),
      };

      store.orders.unshift(order);
      store.carts[sessionId] = [];

      return { order };
    });

    if (result.emptyCart) {
      return res
        .status(400)
        .json({ error: "Cannot place an order with an empty bag." });
    }

    res.status(201).json({ order: result.order });
  } catch (err) {
    next(err);
  }
});

export default router;
