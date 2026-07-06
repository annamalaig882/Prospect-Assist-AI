import { body } from "express-validator";

export const loginRules = [body("email").isEmail(), body("password").isLength({ min: 8 })];

export const leadRules = [
  body("name").isLength({ min: 2 }),
  body("phone").isLength({ min: 8 }),
  body("email").isEmail(),
  body("city").isLength({ min: 2 }),
  body("occupation").isLength({ min: 2 }),
  body("monthlyIncome").isNumeric(),
  body("interestedProduct").isLength({ min: 2 }),
  body("preferredContactTime").isLength({ min: 2 })
];

export const chatRules = [body("message").isString().trim().isLength({ min: 1, max: 1500 })];

export const loanCheckRules = [
  body("loanType").optional().isString().trim().isLength({ min: 2, max: 40 }),
  body("monthlyIncome").isNumeric().custom((value) => Number(value) > 0),
  body("existingEmi").optional().isNumeric().custom((value) => Number(value) >= 0),
  body("amount").isNumeric().custom((value) => Number(value) > 0),
  body("tenureYears").optional().isNumeric().custom((value) => Number(value) > 0 && Number(value) <= 40)
];

export const recommendRules = [
  body("goal").optional().isString().trim().isLength({ max: 300 }),
  body("monthlyIncome").optional().isNumeric(),
  body("riskAppetite").optional().isString().trim().isLength({ max: 40 })
];
