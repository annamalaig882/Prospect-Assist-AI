import { Parser } from "json2csv";
import { Lead } from "../models/Lead.js";
import { calculateLeadScore } from "../utils/leadScore.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createLead = asyncHandler(async (req, res) => {
  const score = calculateLeadScore(req.body);
  const lead = await Lead.create({ ...req.body, score, status: score >= 70 ? "Qualified" : "New" });
  res.status(201).json(lead);
});

export const getLeads = asyncHandler(async (req, res) => {
  const { search = "", product = "" } = req.query;
  const query: Record<string, unknown> = {};
  if (search) {
    query.$or = [
      { name: new RegExp(String(search), "i") },
      { email: new RegExp(String(search), "i") },
      { phone: new RegExp(String(search), "i") },
      { city: new RegExp(String(search), "i") }
    ];
  }
  if (product) query.interestedProduct = new RegExp(String(product), "i");
  const leads = await Lead.find(query).sort({ createdAt: -1 });
  res.status(200).json(leads);
});

export const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findByIdAndDelete(req.params.id);
  if (!lead) return res.status(404).json({ message: "Lead not found" });
  return res.status(204).send();
});

export const exportLeadsCsv = asyncHandler(async (_req, res) => {
  const leads = await Lead.find().lean();
  const parser = new Parser({ fields: ["name", "phone", "email", "city", "occupation", "monthlyIncome", "interestedProduct", "preferredContactTime", "score", "status", "createdAt"] });
  res.header("Content-Type", "text/csv; charset=utf-8");
  res.attachment("prospect-assist-leads.csv");
  res.status(200).send(parser.parse(leads));
});
