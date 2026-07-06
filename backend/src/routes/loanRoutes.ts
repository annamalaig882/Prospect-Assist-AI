import { Router } from "express";
import { checkLoan } from "../controllers/loanController.js";
import { validate } from "../middleware/validate.js";
import { loanCheckRules } from "../validators/index.js";

export const loanRoutes = Router();
loanRoutes.post("/check", loanCheckRules, validate, checkLoan);
