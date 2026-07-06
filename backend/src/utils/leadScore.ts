export function calculateLeadScore(input: { monthlyIncome: number; interestedProduct: string; occupation: string }) {
  let score = 35;
  if (input.monthlyIncome >= 150000) score += 30;
  else if (input.monthlyIncome >= 75000) score += 22;
  else if (input.monthlyIncome >= 35000) score += 14;

  if (/home|business|investment|credit/i.test(input.interestedProduct)) score += 18;
  if (/salaried|professional|business/i.test(input.occupation)) score += 12;
  return Math.min(score, 100);
}
