import { GoogleGenAI } from "@google/genai";
import { AIStrategyRequest } from '../types';

// Initialize lazily to avoid top-level process.env access issues during import
let aiClient: GoogleGenAI | null = null;

const getAIClient = () => {
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return aiClient;
};

export const generateEsportsStrategy = async (request: AIStrategyRequest): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `
      You are a world-class esports coach and analyst. 
      Game: ${request.game}
      Player Rank: ${request.rank}
      
      The player is asking: "${request.query}"
      
      Provide a concise, high-level strategic guide or tip. 
      Use professional gaming terminology but explain it clearly. 
      Format the response with Markdown (headers, bullet points).
      Keep it under 300 words.
      Focus on actionable advice to help them win.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are an elite esports coach known for precise, tactical advice.",
        temperature: 0.7,
      }
    });

    return response.text || "Unable to generate strategy at this time. GG go next.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Connection error. Ensure your comms are online (Check API Key).";
  }
};