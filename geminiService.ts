
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getHerbalAdvice = async (query: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an expert Ayurvedic Consultant at PrakAmrit. Help a customer with the following request: "${query}". 
      Recommend specific raw materials from our catalog: Ashwagandha, Turmeric, Brahmi, Shatavari, Neem, or Triphala. 
      Keep it professional, concise, and deeply rooted in Ayurvedic principles.`,
      config: {
        temperature: 0.7,
        systemInstruction: "You are the AI Assistant for PrakAmrit, an Ayurvedic Raw Materials supplier. Your goal is to guide clients on which herbs might suit their business or health needs."
      }
    });
    return response.text || "I'm sorry, I couldn't process that advice. Please reach out to our team.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Our herbal consultant is currently offline. Please explore our catalog.";
  }
};
