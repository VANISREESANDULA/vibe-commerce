import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
  productId: String,
  name: String,
  price: Number,
  qty: { type: Number, default: 1 },
});

export default mongoose.model("CartItem", cartSchema);
