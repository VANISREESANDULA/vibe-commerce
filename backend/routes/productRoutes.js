import express from "express";
import Product from "../models/Product.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      { name: "Vibe Hoodie", price: 1299, image: "/hoodie.png" },
      { name: "Vibe Tee", price: 699, image: "/tshirt.png" },
      { name: "Vibe Mug", price: 299, image: "/mug.png" },
      { name: "Vibe Cap", price: 499, image: "/cap.png" },
    ]);
  }
  const products = await Product.find();
  res.json(products);
});

export default router;
