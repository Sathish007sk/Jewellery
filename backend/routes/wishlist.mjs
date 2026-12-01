import { Router } from "express";
import { getSessionId, mutateStore, readStore } from "../lib/store.mjs";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const store = await readStore();
    const productIds = store.wishlists[sessionId] ?? [];
    res.json({ productIds });
  } catch (err) {
    next(err);
  }
});

router.post("/toggle", async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const { productId } = req.body ?? {};

    if (typeof productId !== "string" || !productId.trim()) {
      return res.status(400).json({ error: "productId is required" });
    }

    const result = await mutateStore((store) => {
      const exists = store.products.some((p) => p.id === productId);
      if (!exists) {
        return { notFound: true };
      }

      const current = store.wishlists[sessionId] ?? [];
      const alreadySaved = current.includes(productId);
      const nextIds = alreadySaved
        ? current.filter((id) => id !== productId)
        : [...current, productId];

      store.wishlists[sessionId] = nextIds;
      return { productIds: nextIds, saved: !alreadySaved };
    });

    if (result.notFound) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
