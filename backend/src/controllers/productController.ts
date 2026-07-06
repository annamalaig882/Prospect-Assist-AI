import { Product } from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getProducts = asyncHandler(async (req, res) => {
  const category = req.query.category ? { category: req.query.category } : {};
  const products = await Product.find(category).sort({ popular: -1, category: 1, name: 1 });
  res.json(products);
});
