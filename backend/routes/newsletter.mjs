import { Router } from "express";
import { mutateStore, readStore } from "../lib/store.mjs";

const router = Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.get("/", async (_req, res, next) => {
  try {
    const store = await readStore();
    res.json({ count: store.subscribers.length });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const rawEmail = req.body?.email;
    if (typeof rawEmail !== "string" || !EMAIL_PATTERN.test(rawEmail.trim())) {
      return res
        .status(400)
        .json({ error: "Please enter a valid email address." });
    }

    const email = rawEmail.trim().toLowerCase();

    const result = await mutateStore((store) => {
      const existing = store.subscribers.find((s) => s.email === email);
      if (existing) {
        return { alreadySubscribed: true };
      }

      store.subscribers.push({
        email,
        subscribedAt: new Date().toISOString(),
      });
      return { alreadySubscribed: false };
    });

    if (result.alreadySubscribed) {
      return res.status(200).json({
        subscribed: true,
        alreadySubscribed: true,
        message: "You are already on our Aurelia private list.",
      });
    }

    res.status(201).json({
      subscribed: true,
      alreadySubscribed: false,
      message: "Welcome to Aurelia. Your exclusive invitation has been sent.",
    });
  } catch (err) {
    next(err);
  }
});

export default router;
