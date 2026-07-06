import { Router } from "express";
import { createLead, deleteLead, exportLeadsCsv, getLeads } from "../controllers/leadController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { leadRules } from "../validators/index.js";

export const leadRoutes = Router();
leadRoutes.post("/", leadRules, validate, createLead);
leadRoutes.get("/", requireAuth, getLeads);
leadRoutes.get("/export", requireAuth, exportLeadsCsv);
leadRoutes.delete("/:id", requireAuth, deleteLead);
