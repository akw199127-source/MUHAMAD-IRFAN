
import { GoogleGenAI } from "@google/genai";

// Fix: Use process.env.API_KEY directly and use named parameter for initialization
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAICommandSuggestion = async (input: string) => {
  try {
    // Fix: Use ai.models.generateContent directly with the correct model name
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `User is in a GPON network management console. User typed: "${input}". 
      Respond as a network expert terminal. If it looks like a command, explain what it does or suggest the correct syntax for GPON management (e.g., show run, display ont info, etc.). 
      Keep it very short (max 2 sentences).`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 100,
      }
    });
    // Fix: Access the .text property directly (do not use text() as a method)
    return response.text || "Command recognized.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error getting AI suggestion.";
  }
};
