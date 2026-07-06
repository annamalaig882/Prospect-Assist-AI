import bcrypt from "bcrypt";
import { connectDb } from "../config/db.js";
import { env } from "../config/env.js";
import { Admin } from "../models/Admin.js";
import { ChatHistory } from "../models/ChatHistory.js";
import { Lead } from "../models/Lead.js";
import { Product } from "../models/Product.js";

const products = [
  { name: "IDBI Smart Savings", category: "Savings", summary: "Everyday digital savings account for salary, UPI and branch banking.", features: ["Digital onboarding", "Debit card", "Mobile banking"], eligibility: ["Indian resident", "Valid KYC"], popular: true },
  { name: "IDBI Priority Current", category: "Current", summary: "Current account for businesses with higher transaction needs.", features: ["Bulk payments", "Cheque services", "Business support"], eligibility: ["Business KYC"], minIncome: 50000 },
  { name: "IDBI Assured FD", category: "FD", summary: "Low-risk fixed deposit for planned savings and predictable maturity value.", features: ["Flexible tenure", "Nomination", "Loan against FD"], eligibility: ["Valid KYC"], popular: true },
  { name: "IDBI Recurring Deposit", category: "RD", summary: "Monthly savings product for disciplined goal-based deposits.", features: ["Monthly deposits", "Goal planning", "Auto debit"], eligibility: ["Savings account"] },
  { name: "IDBI Home Loan", category: "Loan", summary: "Housing finance for purchase, construction or balance transfer.", features: ["Long tenure", "Balance transfer", "Top-up options"], eligibility: ["Stable income", "Property documents"], interestRate: "From indicative 8.75%", minIncome: 30000, popular: true },
  { name: "IDBI Personal Loan", category: "Loan", summary: "Unsecured loan for planned personal expenses.", features: ["Fast processing", "Flexible tenure", "No collateral"], eligibility: ["Stable salary", "Credit assessment"], interestRate: "From indicative 11.25%", minIncome: 25000 },
  { name: "IDBI Vehicle Loan", category: "Loan", summary: "Finance for new and used two-wheelers and cars.", features: ["Attractive tenure", "Dealer support", "EMI options"], eligibility: ["Income proof", "Vehicle quote"], interestRate: "From indicative 9.25%" },
  { name: "IDBI Education Loan", category: "Loan", summary: "Education finance for approved courses in India or abroad.", features: ["Course-cost support", "Moratorium guidance", "Co-applicant review"], eligibility: ["Admission proof", "Co-applicant assessment"], interestRate: "From indicative 9.75%" },
  { name: "IDBI Rewards Credit Card", category: "Credit Card", summary: "Card for everyday rewards, fuel and shopping spends.", features: ["Reward points", "Fuel surcharge waiver", "Online controls"], eligibility: ["Income proof", "Credit score"], minIncome: 35000, popular: true },
  { name: "IDBI Secure Insurance", category: "Insurance", summary: "Protection-oriented insurance discovery for family security needs.", features: ["Life cover", "Premium planning", "Assisted advisory"], eligibility: ["Age and underwriting checks"] },
  { name: "IDBI Wealth Builder", category: "Investment", summary: "Investment discovery for long-term wealth goals.", features: ["Risk profiling", "Goal mapping", "Assisted selection"], eligibility: ["KYC", "Risk consent"], riskLevel: "Medium" }
];

const sampleLeads = [
  {
    name: "Aarav Mehta",
    phone: "9876543210",
    email: "aarav.mehta@example.com",
    city: "Mumbai",
    occupation: "Salaried",
    monthlyIncome: 85000,
    interestedProduct: "Home Loan",
    preferredContactTime: "Evening",
    source: "seed",
    score: 85,
    status: "Qualified"
  },
  {
    name: "Priya Raman",
    phone: "9876501234",
    email: "priya.raman@example.com",
    city: "Chennai",
    occupation: "Self-employed",
    monthlyIncome: 62000,
    interestedProduct: "Credit Card",
    preferredContactTime: "Afternoon",
    source: "seed",
    score: 72,
    status: "Qualified"
  }
];

const sampleChats = [
  {
    sessionId: "seed-home-loan",
    customerName: "Aarav Mehta",
    phone: "9876543210",
    productIntent: "Home Loan",
    language: "en",
    leadGenerated: true,
    messages: [
      { role: "user", content: "I need a home loan", language: "en" },
      { role: "assistant", content: "Eligibility: Home loan eligibility depends on income stability, age, credit score, existing EMIs, property value and tenure.\n\nNext steps: Share property value, required amount and city for a callback.", language: "en" }
    ]
  },
  {
    sessionId: "seed-fixed-deposit",
    customerName: "Priya Raman",
    phone: "9876501234",
    productIntent: "Fixed Deposit",
    language: "en",
    leadGenerated: false,
    messages: [
      { role: "user", content: "Tell me about FD", language: "en" },
      { role: "assistant", content: "Eligibility: Customers with valid KYC can generally book a fixed deposit.\n\nBenefits: Fixed deposits help with low-risk planned savings and predictable maturity value.", language: "en" }
    ]
  }
];

export async function seedDefaults() {
  const [adminCount, productCount, leadCount, chatCount] = await Promise.all([
    Admin.countDocuments(),
    Product.countDocuments(),
    Lead.countDocuments(),
    ChatHistory.countDocuments()
  ]);
  if (!adminCount) {
    await Admin.create({ name: "IDBI Admin", email: env.adminEmail, passwordHash: await bcrypt.hash(env.adminPassword, 12) });
  }
  if (!productCount) {
    await Product.insertMany(products);
  }
  if (!leadCount) {
    await Lead.insertMany(sampleLeads);
  }
  if (!chatCount) {
    await ChatHistory.insertMany(sampleChats);
  }
}

if (process.argv[1]?.endsWith("seed.ts")) {
  connectDb().then(seedDefaults).then(() => process.exit(0));
}
