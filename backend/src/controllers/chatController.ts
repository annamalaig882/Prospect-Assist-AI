import { randomUUID } from "crypto";
import { getAssistantResponse } from "../services/aiService.js";
import { ChatHistory } from "../models/ChatHistory.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const chat = asyncHandler(async (req, res) => {
  const { message, sessionId = randomUUID(), customerName, phone } = req.body;
  const existing = await ChatHistory.findOne({ sessionId });
  const history = existing?.messages.map((item) => ({ role: item.role, content: item.content })) ?? [];
  const ai = await getAssistantResponse(message, history);

  const chatDoc =
    existing ??
    new ChatHistory({
      sessionId,
      customerName,
      phone,
      language: ai.language,
      messages: []
    });

  chatDoc.messages.push({ role: "user", content: message, language: ai.language });
  chatDoc.messages.push({ role: "assistant", content: ai.response, language: ai.language });
  chatDoc.language = ai.language;
  if (ai.intent) chatDoc.productIntent = String(ai.intent);
  if (ai.buyingIntent) chatDoc.leadGenerated = true;
  await chatDoc.save();

  res.status(200).json({
    sessionId,
    response: ai.response,
    language: ai.language,
    source: ai.source,
    intent: ai.intent,
    buyingIntent: Boolean(ai.buyingIntent),
    leadActions: ai.leadActions ?? [],
    timestamp: new Date().toISOString()
  });
});

export const getChats = asyncHandler(async (_req, res) => {
  const chats = await ChatHistory.find().sort({ updatedAt: -1 }).limit(100);
  res.status(200).json(chats);
});
