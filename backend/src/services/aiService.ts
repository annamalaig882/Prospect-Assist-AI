import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";
import { bankingSystemPrompt } from "../ai/prompts.js";
import {
  buildProfessionalResponse,
  detectBankingIntent,
  detectLanguage,
  hasBuyingIntent,
  isBankingQuery,
  ruleBasedAssistant,
  type AssistantResult
} from "../ai/ruleBasedAssistant.js";

const leadActions = ["Apply Now", "Schedule Callback", "Talk to Relationship Manager"];

function withIntentMetadata(result: AssistantResult, message: string): AssistantResult {
  const intent = result.intent ?? detectBankingIntent(message);
  const buyingIntent = result.buyingIntent ?? hasBuyingIntent(message, intent);
  return {
    ...result,
    intent,
    buyingIntent,
    leadActions: buyingIntent ? leadActions : result.leadActions
  };
}

function buildGeminiPrompt(message: string, intent?: string) {
  const fallback = buildProfessionalResponse(message, intent as never);
  return `Customer message: ${message}
Detected banking intent: ${intent ?? "General Banking"}

Return a professional banking response for the detected intent. Use these exact section labels:
Eligibility:
Benefits:
Requirements:
Disclaimer:
Next steps:

Keep it concise, practical, and product-specific. Do not mention internal intent detection. Do not promise approval, final rates, guaranteed returns, or sanctions.

If you are unsure, use this safe structure as the baseline:
${fallback}`;
}

export async function getAssistantResponse(message: string, history: Array<{ role: string; content: string }> = []) {
  const language = detectLanguage(message);
  const intent = detectBankingIntent(message);
  const buyingIntent = hasBuyingIntent(message, intent);

  if (!isBankingQuery(message)) {
    return ruleBasedAssistant({ message, language });
  }

  if (!env.geminiApiKey) {
    return ruleBasedAssistant({ message, language });
  }

  try {
    const genAI = new GoogleGenerativeAI(env.geminiApiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash", systemInstruction: bankingSystemPrompt });
    const chat = model.startChat({
      history: history.slice(-8).map((item) => ({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: item.content }]
      }))
    });
    const result = await chat.sendMessage(buildGeminiPrompt(message, intent));
    const response = result.response.text().trim();
    if (!response || !/Eligibility:|Benefits:|Requirements:|Disclaimer:|Next steps:/i.test(response)) {
      return withIntentMetadata(ruleBasedAssistant({ message, language }), message);
    }
    return {
      response,
      language,
      source: "gemini",
      intent,
      buyingIntent,
      leadActions: buyingIntent ? leadActions : undefined
    };
  } catch {
    return withIntentMetadata(ruleBasedAssistant({ message, language }), message);
  }
}
