
import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
};

/**
 * Strips remaining markdown symbols (asterisks, hashtags) just in case the model outputs them.
 */
const sanitizeResponse = (text: string): string => {
  return text
    .replace(/\*\*/g, '') // Remove bold asterisks
    .replace(/\*/g, '')  // Remove single asterisks
    .replace(/#/g, '')   // Remove hashtags
    .replace(/__/g, '')  // Remove underscores
    .trim();
};

export const startTaxChat = (): Chat => {
  const ai = getAIClient();
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.1, // Lowered temperature further for even stricter adherence to formatting
    },
  });
};

export const sendMessageToAI = async (chat: Chat, message: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await chat.sendMessage({ message });
    const rawText = response.text || "I'm sorry, I couldn't process that. Please try again.";
    return sanitizeResponse(rawText);
  } catch (error) {
    console.error("AI Error:", error);
    if (error.message?.includes("Requested entity was not found")) {
        return "Service unavailable. Please check your configuration.";
    }
    return "Something went wrong. Please ensure your query is related to the Nigeria Tax Act 2025.";
  }
};
