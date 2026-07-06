import { calculateEmi } from "../utils/emi.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const rates: Record<string, number> = {
  personal: 11.25,
  home: 8.75,
  vehicle: 9.25,
  education: 9.75,
  business: 12.5
};

export const checkLoan = asyncHandler(async (req, res) => {
  const { loanType = "personal", monthlyIncome, existingEmi = 0, amount, tenureYears = 5 } = req.body;
  const rate = rates[String(loanType).toLowerCase()] ?? rates.personal;
  const emi = calculateEmi(Number(amount), rate, Number(tenureYears));
  const disposable = Number(monthlyIncome) * 0.55 - Number(existingEmi);
  const eligible = disposable >= emi;
  const recommendedAmount = Math.max(0, Math.round((disposable / Math.max(emi, 1)) * Number(amount)));

  res.json({
    loanType,
    rate,
    emi,
    eligible,
    recommendedAmount: eligible ? Number(amount) : recommendedAmount,
    message: eligible
      ? "Indicatively eligible based on income and existing obligations. Final approval depends on bank verification."
      : "Requested EMI may be high for the stated income. Consider lower amount, longer tenure or reducing existing obligations."
  });
});
