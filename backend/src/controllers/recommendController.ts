import { Product } from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const recommend = asyncHandler(async (req, res) => {
  const { goal = "", monthlyIncome = 0, riskAppetite = "low" } = req.body;
  const filters: Record<string, unknown>[] = [];
  if (/loan|home|vehicle|education|business/i.test(goal)) filters.push({ category: "Loan" });
  if (/save|salary|daily/i.test(goal)) filters.push({ category: "Savings" });
  if (/deposit|safe|fixed/i.test(goal)) filters.push({ category: "FD" });
  if (/card|reward|travel|fuel/i.test(goal)) filters.push({ category: "Credit Card" });
  if (/invest|wealth/i.test(goal)) filters.push({ category: "Investment", riskLevel: new RegExp(String(riskAppetite), "i") });
  const query = filters.length ? { $or: filters } : {};
  const products = await Product.find(query).limit(5);
  const affordable = products.filter((p) => !p.get("minIncome") || Number(p.get("minIncome")) <= Number(monthlyIncome));
  res.json({ recommendations: affordable.length ? affordable : products, reason: "Matched using goal, income and product fit rules." });
});
