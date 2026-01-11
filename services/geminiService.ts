import { GoogleGenAI, Type } from "@google/genai";
import { AIStrategyRequest, BlogPost, Category } from '../types';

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

export const generateBlogPost = async (topic: string, game: string, category: string): Promise<Partial<BlogPost>> => {
  try {
    const ai = getAIClient();
    const prompt = `
      Write a professional esports blog post.
      Topic: ${topic}
      Game: ${game}
      Category: ${category}
      
      The output must be a valid JSON object with the following schema:
      - title: A catchy, click-worthy title.
      - excerpt: A 2-sentence summary of the article (under 160 characters).
      - content: The full article body in strictly formatted Markdown. Use ## for headers, * for bold, etc. Include a "Pro Tip" section.
      - readTime: Estimated read time (e.g., "5 min read").
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            excerpt: { type: Type.STRING },
            content: { type: Type.STRING },
            readTime: { type: Type.STRING },
          },
          required: ["title", "excerpt", "content", "readTime"],
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Blog Gen Error:", error);
    throw error;
  }
};