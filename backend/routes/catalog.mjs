import { Router } from "express";
import { readStore } from "../lib/store.mjs";

const router = Router();

router.get("/products", async (req, res, next) => {
  try {
    const store = await readStore();
    const { category, search, bestSellers } = req.query;

    let products = store.products;

    if (typeof category === "string" && category.trim()) {
      const normalized = category.trim().toLowerCase();
      products = products.filter(
        (p) => p.category.toLowerCase() === normalized
      );
    }

    if (bestSellers === "true") {
      products = products.filter((p) => p.isBestSeller);
    }

    if (typeof search === "string" && search.trim()) {
      const q = search.trim().toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    res.json({ products, total: products.length });
  } catch (err) {
    next(err);
  }
});

router.get("/products/:id", async (req, res, next) => {
  try {
    const store = await readStore();
    const product = store.products.find((p) => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

router.get("/categories", async (_req, res, next) => {
  try {
    const store = await readStore();
    res.json({ categories: store.categories });
  } catch (err) {
    next(err);
  }
});

router.get("/testimonials", async (_req, res, next) => {
  try {
    const store = await readStore();
    res.json({ testimonials: store.testimonials });
  } catch (err) {
    next(err);
  }
});

export default router;
