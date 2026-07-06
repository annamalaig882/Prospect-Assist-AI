import { calculateEmi } from "../utils/emi.js";

export type BankingIntent =
  | "Savings Account"
  | "Fixed Deposit"
  | "Credit Card"
  | "Home Loan"
  | "Personal Loan"
  | "Education Loan"
  | "Vehicle Loan"
  | "Business Loan"
  | "Insurance"
  | "Investment";

type AssistantInput = {
  message: string;
  language?: "en" | "hi" | "ta";
  customer?: Record<string, unknown>;
};

export type AssistantResult = {
  response: string;
  language: "en" | "hi" | "ta";
  source: "rule-based" | "gemini";
  intent?: BankingIntent;
  buyingIntent?: boolean;
  leadActions?: string[];
};

const translations = {
  en: {
    intro:
      "I can help with savings accounts, loans, credit cards, fixed deposits, insurance, investments, eligibility checks and EMI estimates. Share your goal, income range, city and preferred product so I can guide you clearly.",
    unrelated:
      "I can help only with banking product discovery and related financial questions. Please ask about loans, cards, accounts, deposits, insurance, investments, eligibility or EMI.",
    lead:
      "Please share your name, phone, email, city, occupation, monthly income and preferred contact time so an IDBI relationship manager can assist you."
  },
  hi: {
    intro:
      "मैं बचत खाते, ऋण, क्रेडिट कार्ड, फिक्स्ड डिपॉजिट, बीमा, निवेश, पात्रता और EMI अनुमान में मदद कर सकता हूँ। कृपया अपना लक्ष्य, आय, शहर और पसंदीदा उत्पाद बताएं।",
    unrelated:
      "मैं केवल बैंकिंग उत्पादों और संबंधित वित्तीय प्रश्नों में मदद कर सकता हूँ। कृपया ऋण, कार्ड, खाते, जमा, बीमा, निवेश, पात्रता या EMI के बारे में पूछें।",
    lead:
      "कृपया अपना नाम, फोन, ईमेल, शहर, व्यवसाय, मासिक आय और संपर्क का पसंदीदा समय साझा करें ताकि IDBI रिलेशनशिप मैनेजर आपकी सहायता कर सके।"
  },
  ta: {
    intro:
      "சேமிப்பு கணக்கு, கடன், கிரெடிட் கார்டு, நிலையான வைப்பு, காப்பீடு, முதலீடு, தகுதி மற்றும் EMI மதிப்பீட்டில் உதவ முடியும். உங்கள் இலக்கு, வருமானம், நகரம் மற்றும் விருப்பமான தயாரிப்பை பகிரவும்.",
    unrelated:
      "வங்கி தயாரிப்புகள் மற்றும் தொடர்புடைய நிதி கேள்விகளுக்கே நான் உதவ முடியும். கடன், கார்டு, கணக்கு, வைப்பு, காப்பீடு, முதலீடு, தகுதி அல்லது EMI பற்றி கேளுங்கள்.",
    lead:
      "IDBI உறவு மேலாளர் உதவுவதற்காக உங்கள் பெயர், தொலைபேசி, மின்னஞ்சல், நகரம், தொழில், மாத வருமானம் மற்றும் தொடர்பு கொள்ள விரும்பும் நேரத்தை பகிரவும்."
  }
} as const;

const leadActions = ["Apply Now", "Schedule Callback", "Talk to Relationship Manager"];
const buyingWords = /(need|want|apply|looking for|interested|required?|buy|get|open|schedule|callback|talk to|contact|urgent|வேண்டும்|தேவை|चाहिए|लेना|अप्लाई|खोलना)/i;
const unrelatedWords = /(weather|movie|recipe|cricket|politic|game|song|joke|news|train|flight)/i;

const intentPatterns: Array<{ intent: BankingIntent; patterns: RegExp[] }> = [
  { intent: "Education Loan", patterns: [/education\s*loan|student\s*loan|study\s*loan|college\s*loan|tuition|शिक्षा\s*ऋण|एजुकेशन\s*लोन|विद्या|கல்வி\s*கடன்|படிப்பு\s*கடன்/i] },
  { intent: "Home Loan", patterns: [/home\s*loan|house\s*loan|housing|mortgage|property\s*loan|होम\s*लोन|घर\s*का\s*लोन|आवास\s*ऋण|வீட்டு\s*கடன்|வீடு\s*கடன்/i] },
  { intent: "Personal Loan", patterns: [/personal\s*loan|instant\s*loan|unsecured\s*loan|cash\s*loan|पर्सनल\s*लोन|व्यक्तिगत\s*ऋण|தனிநபர்\s*கடன்|பெர்சனல்\s*லோன்/i] },
  { intent: "Vehicle Loan", patterns: [/vehicle\s*loan|car\s*loan|bike\s*loan|auto\s*loan|two.?wheeler|four.?wheeler/i] },
  { intent: "Business Loan", patterns: [/business\s*loan|msme|working\s*capital|shop\s*loan/i] },
  { intent: "Credit Card", patterns: [/credit\s*card|best\s*card|card\s*recommend|reward\s*card|fuel\s*card|travel\s*card|क्रेडिट\s*कार्ड|कार्ड\s*चाहिए|கிரெடிட்\s*கார்டு|கார்டு\s*வேண்டும்/i] },
  { intent: "Fixed Deposit", patterns: [/fixed\s*deposit|\bfd\b|term\s*deposit|deposit\s*rate|fd\s*rate|फिक्स्ड\s*डिपॉजिट|एफडी|सावधि\s*जमा|நிலையான\s*வைப்பு|எஃப்\.?டி|வைப்பு/i] },
  { intent: "Savings Account", patterns: [/savings?\s*account|salary\s*account|open\s*account|bank\s*account|upi\s*account|बचत\s*खाता|सेविंग\s*खाता|खाता\s*चाहिए|சேமிப்பு\s*கணக்கு|வங்கி\s*கணக்கு|கணக்கு\s*வேண்டும்/i] },
  { intent: "Insurance", patterns: [/insurance|life\s*cover|health\s*cover|protection/i] },
  { intent: "Investment", patterns: [/investment|mutual\s*fund|wealth|sip|portfolio|risk\s*appetite/i] }
];

const bankingWords = /(bank|loan|account|card|deposit|fd|emi|interest|rate|eligib|kyc|income|cibil|credit|debit|saving|insurance|investment|upi|relationship manager|लोन|ऋण|खाता|बचत|कार्ड|एफडी|கடன்|கணக்கு|சேமிப்பு|கார்டு|வைப்பு)/i;

export function detectLanguage(text: string): "en" | "hi" | "ta" {
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta";
  return "en";
}

export function detectBankingIntent(text: string): BankingIntent | undefined {
  for (const item of intentPatterns) {
    if (item.patterns.some((pattern) => pattern.test(text))) return item.intent;
  }
  if (/loan|लोन|ऋण|கடன்/i.test(text)) return "Personal Loan";
  return undefined;
}

export function isBankingQuery(text: string) {
  return Boolean(detectBankingIntent(text) || bankingWords.test(text));
}

export function hasBuyingIntent(text: string, intent?: BankingIntent) {
  if (!intent) return false;
  return buyingWords.test(text) || /\b(best|recommend|guidance|information|tell me about|for me)\b/i.test(text);
}

function sectionedResponse(intent: BankingIntent, message: string) {
  const normalized = message.toLowerCase();
  const amount = Number(normalized.match(/(?:rs\.?|inr|₹)?\s?(\d{5,9})/)?.[1]);
  const years = Number(normalized.match(/(\d{1,2})\s?(year|yr|years)/)?.[1] ?? 5);
  const rate = Number(normalized.match(/(\d{1,2}(?:\.\d+)?)\s?%/)?.[1] ?? 10.5);

  if (/emi|installment|instalment/.test(normalized) && amount) {
    const emi = calculateEmi(amount, rate, years).toLocaleString("en-IN");
    return `Intent: ${intent}\n\nEligibility: EMI affordability depends on monthly income, existing EMIs, credit profile and requested tenure.\n\nBenefits: For ₹${amount.toLocaleString("en-IN")}, the indicative EMI at ${rate}% for ${years} years is about ₹${emi} per month.\n\nRequirements: Keep income proof, KYC, bank statements and existing loan details ready.\n\nDisclaimer: This is an indicative estimate only; final approval, rate and charges depend on bank verification.\n\nNext steps: Share your income, city and preferred contact time if you want an IDBI relationship manager to review this.`;
  }

  const responses: Record<BankingIntent, string> = {
    "Credit Card":
      "Intent: Credit Card\n\nEligibility: Credit cards are generally assessed using monthly income, employment type, credit score, existing obligations and repayment history.\n\nBenefits: Based on your usage, you can compare reward points, fuel surcharge waivers, travel benefits, online controls and statement-cycle convenience. For most first-time users, a rewards or lifestyle card with clear fees is a practical starting point.\n\nRequirements: Keep PAN, Aadhaar/KYC, income proof, address proof and recent bank statements or salary slips ready.\n\nDisclaimer: Card approval, credit limit, annual fee and offers are subject to bank policy and bureau checks. Paying the full bill on time is important to avoid finance charges.\n\nNext steps: Share your monthly income, city and main spend category such as fuel, shopping, travel or bills so I can recommend the best-fit card path.",
    "Personal Loan":
      "Intent: Personal Loan\n\nEligibility: A personal loan is usually evaluated on stable income, employer or business profile, credit score, age, existing EMIs and repayment capacity.\n\nBenefits: It can help with planned expenses without collateral, with flexible amount and tenure options subject to approval.\n\nRequirements: Keep identity/address KYC, PAN, salary slips or income documents, bank statements and existing loan details ready.\n\nDisclaimer: Final eligibility, rate, processing fee and disbursal depend on bank verification and credit assessment.\n\nNext steps: Share required amount, monthly income, existing EMI and preferred tenure to check indicative affordability or request a callback.",
    "Savings Account":
      "Intent: Savings Account\n\nEligibility: Indian residents with valid KYC can generally apply for a savings account, subject to account variant and bank checks.\n\nBenefits: A savings account supports salary credits, UPI, debit card usage, mobile banking, bill payments and everyday deposits.\n\nRequirements: Keep PAN, Aadhaar or valid KYC documents, mobile number, address proof and nominee details ready.\n\nDisclaimer: Features, charges, minimum balance rules and account variants may differ by location and bank policy.\n\nNext steps: Share whether this is for salary, personal savings, digital payments or family banking so I can guide you to the right account type.",
    "Fixed Deposit":
      "Intent: Fixed Deposit\n\nEligibility: Customers with valid KYC can generally book a fixed deposit; resident, senior citizen and entity rules may differ.\n\nBenefits: Fixed deposits are useful for low-risk planned savings, predictable maturity value, flexible tenure choices and nomination. Some variants may support loan or overdraft against FD.\n\nRequirements: Keep KYC details, funding account, deposit amount, tenure preference and nominee information ready.\n\nDisclaimer: Interest rates, premature withdrawal rules, tax deduction and maturity values are subject to current bank terms.\n\nNext steps: Share deposit amount, preferred tenure and whether you need monthly interest or maturity payout.",
    "Education Loan":
      "Intent: Education Loan\n\nEligibility: Education loans are assessed using course admission, institution type, student/co-applicant profile, collateral or guarantee rules, academic record and repayment capacity.\n\nBenefits: They can support tuition fees, living expenses, books, equipment and other approved education costs with structured repayment after the course period.\n\nRequirements: Keep admission letter, fee structure, KYC, academic records, co-applicant income proof, collateral documents if applicable and bank statements ready.\n\nDisclaimer: Sanction amount, margin, moratorium, collateral and interest rate depend on bank policy and verification.\n\nNext steps: Share course, country, institution, total cost, co-applicant income and required amount for indicative guidance.",
    "Home Loan":
      "Intent: Home Loan\n\nEligibility: Home loan eligibility depends on income stability, age, credit score, existing EMIs, property value, legal/title checks and preferred tenure.\n\nBenefits: It supports purchase, construction, renovation or balance transfer needs with longer tenure and structured EMI planning.\n\nRequirements: Keep KYC, income proof, bank statements, property papers, sale agreement, tax documents and existing loan details ready.\n\nDisclaimer: Final sanction, rate, LTV, charges and disbursal depend on bank verification, property valuation and legal checks.\n\nNext steps: Share property value, required amount, monthly income, city and tenure to check indicative EMI or request a callback.",
    "Vehicle Loan":
      "Intent: Vehicle Loan\n\nEligibility: Vehicle finance is assessed using income, credit profile, vehicle type, on-road price, down payment and repayment capacity.\n\nBenefits: It can finance new or used cars and two-wheelers with EMI options and dealer documentation support.\n\nRequirements: Keep KYC, income proof, bank statements, vehicle quotation, insurance details and down payment information ready.\n\nDisclaimer: Approval, margin, rate and tenure depend on bank policy, vehicle category and verification.\n\nNext steps: Share vehicle type, on-road price, down payment and preferred tenure for EMI guidance.",
    "Business Loan":
      "Intent: Business Loan\n\nEligibility: Business loan assessment looks at business vintage, turnover, banking transactions, GST/ITR records, profitability, collateral where applicable and repayment capacity.\n\nBenefits: It can support working capital, expansion, equipment purchase or cash-flow needs.\n\nRequirements: Keep business KYC, PAN, GST details, ITR/financials, bank statements, ownership proof and loan purpose ready.\n\nDisclaimer: Sanction, rate, collateral and documentation depend on bank assessment and policy.\n\nNext steps: Share business type, turnover, required amount, city and loan purpose for next-step guidance.",
    Insurance:
      "Intent: Insurance\n\nEligibility: Insurance suitability depends on age, health, income, dependents, existing cover and underwriting rules.\n\nBenefits: Protection products can help cover family security, health risk, loan protection or long-term financial planning needs.\n\nRequirements: Keep KYC, income details, nominee information and health or existing-policy details ready.\n\nDisclaimer: Coverage, premium, exclusions and claims are subject to insurer underwriting and policy terms.\n\nNext steps: Share the protection goal, age, family dependency and preferred premium range.",
    Investment:
      "Intent: Investment\n\nEligibility: Investment recommendations require KYC, risk profiling, investment horizon, goal amount and liquidity preference.\n\nBenefits: A suitable plan can align savings with goals such as wealth creation, education, retirement or emergency planning.\n\nRequirements: Keep PAN/KYC, bank details, risk appetite, goal timeline and existing investment information ready.\n\nDisclaimer: Market-linked investments carry risk and returns are not guaranteed. Product selection should follow suitability checks.\n\nNext steps: Share your goal, time horizon, monthly investment comfort and risk appetite."
  };

  return responses[intent];
}

export function buildProfessionalResponse(message: string, intent?: BankingIntent, language?: "en" | "hi" | "ta") {
  const lang = language || detectLanguage(message);
  if (!intent) return translations[lang].intro;
  return sectionedResponse(intent, message);
}

export function ruleBasedAssistant({ message, language }: AssistantInput): AssistantResult {
  const lang = language || detectLanguage(message);
  const intent = detectBankingIntent(message);
  const buyingIntent = hasBuyingIntent(message, intent);

  if (unrelatedWords.test(message) && !isBankingQuery(message)) {
    return { response: translations[lang].unrelated, language: lang, source: "rule-based" };
  }

  if (/apply|call|contact|lead|callback/i.test(message) && !intent) {
    return { response: translations[lang].lead, language: lang, source: "rule-based", buyingIntent: true, leadActions };
  }

  return {
    response: buildProfessionalResponse(message, intent, lang),
    language: lang,
    source: "rule-based",
    intent,
    buyingIntent,
    leadActions: buyingIntent ? leadActions : undefined
  };
}

