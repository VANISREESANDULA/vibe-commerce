import express from "express";
import CartItem from "../models/CartItem.js";
import { nanoid } from "nanoid";

const router = express.Router();

router.get("/", async (req, res) => {
  const items = await CartItem.find();
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  res.json({ items, total });
});

router.post("/", async (req, res) => {
  const { productId, name, price } = req.body;
  const existing = await CartItem.findOne({ productId });
  if (existing) {
    existing.qty += 1;
    await existing.save();
    return res.json(existing);
  }
  const item = await CartItem.create({ productId, name, price, qty: 1 });
  res.status(201).json(item);
});

router.post("/:id", async (req, res) => {
  const { qty } = req.body;
  const item = await CartItem.findById(req.params.id);
  if (!item) return res.status(404).json({ error: "Item not found" });
  item.qty = qty;
  await item.save();
  res.json(item);
});

router.delete("/:id", async (req, res) => {
  await CartItem.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

router.post("/checkout", async (req, res) => {
  const items = await CartItem.find();
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const receipt = {
    id: nanoid(),
    total,
    timestamp: new Date().toISOString(),
  };
  await CartItem.deleteMany();
  res.json({ receipt });
});

export default router;
