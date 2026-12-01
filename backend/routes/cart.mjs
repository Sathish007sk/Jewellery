import { Router } from "express";
import { getSessionId, mutateStore, readStore } from "../lib/store.mjs";

const router = Router();
const FREE_SHIPPING_THRESHOLD = 100;

function formatCartResponse(store, sessionId) {
  const rawItems = store.carts[sessionId] ?? [];
  const items = [];

  for (const entry of rawItems) {
    const product = store.products.find((p) => p.id === entry.productId);
    if (product && entry.quantity > 0) {
      items.push({
        product,
        quantity: entry.quantity,
        lineTotal: Number((product.price * entry.quantity).toFixed(2)),
      });
    }
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
  );

  return {
    items,
    itemCount,
    subtotal,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    qualifiesForFreeShipping: subtotal >= FREE_SHIPPING_THRESHOLD,
  };
}

router.get("/", async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const store = await readStore();
    res.json(formatCartResponse(store, sessionId));
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const { productId, quantity = 1 } = req.body ?? {};
    const qty = Number(quantity);

    if (typeof productId !== "string" || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({
        error: "Valid productId and positive integer quantity are required",
      });
    }

    const result = await mutateStore((store) => {
      const product = store.products.find((p) => p.id === productId);
      if (!product) {
        return { notFound: true };
      }

      const current = store.carts[sessionId] ?? [];
      const existing = current.find((item) => item.productId === productId);
      if (existing) {
        existing.quantity += qty;
      } else {
        current.push({ productId, quantity: qty });
      }
      store.carts[sessionId] = current;

      return { payload: formatCartResponse(store, sessionId) };
    });

    if (result.notFound) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.status(200).json(result.payload);
  } catch (err) {
    next(err);
  }
});

router.patch("/:productId", async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const { productId } = req.params;
    const qty = Number(req.body?.quantity);

    if (!Number.isInteger(qty)) {
      return res.status(400).json({ error: "Integer quantity is required" });
    }

    const payload = await mutateStore((store) => {
      const current = store.carts[sessionId] ?? [];
      if (qty <= 0) {
        store.carts[sessionId] = current.filter(
          (item) => item.productId !== productId
        );
      } else {
        const existing = current.find((item) => item.productId === productId);
        if (existing) {
          existing.quantity = qty;
        } else {
          const existsInCatalog = store.products.some(
            (p) => p.id === productId
          );
          if (existsInCatalog) {
            current.push({ productId, quantity: qty });
          }
        }
        store.carts[sessionId] = current;
      }
      return formatCartResponse(store, sessionId);
    });

    res.json(payload);
  } catch (err) {
    next(err);
  }
});

router.delete("/:productId", async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const { productId } = req.params;

    const payload = await mutateStore((store) => {
      const current = store.carts[sessionId] ?? [];
      store.carts[sessionId] = current.filter(
        (item) => item.productId !== productId
      );
      return formatCartResponse(store, sessionId);
    });

    res.json(payload);
  } catch (err) {
    next(err);
  }
});

router.delete("/", async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const payload = await mutateStore((store) => {
      store.carts[sessionId] = [];
      return formatCartResponse(store, sessionId);
    });
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

export default router;
