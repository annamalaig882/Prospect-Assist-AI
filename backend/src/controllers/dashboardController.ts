import { ChatHistory } from "../models/ChatHistory.js";
import { Lead } from "../models/Lead.js";
import { Product } from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const dashboard = asyncHandler(async (_req, res) => {
  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);
  const [totalLeads, todayLeads, products, chatSessions, recentLeads, recentChats, byProduct, monthly] = await Promise.all([
    Lead.countDocuments(),
    Lead.countDocuments({ createdAt: { $gte: startToday } }),
    Product.countDocuments(),
    ChatHistory.countDocuments(),
    Lead.find().sort({ createdAt: -1 }).limit(6),
    ChatHistory.find().sort({ updatedAt: -1 }).limit(5),
    Lead.aggregate([{ $group: { _id: "$interestedProduct", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Lead.aggregate([
      { $group: { _id: { month: { $month: "$createdAt" }, year: { $year: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ])
  ]);
  res.json({ totalLeads, todayLeads, products, chatSessions, recentLeads, recentChats, byProduct, monthly });
});
