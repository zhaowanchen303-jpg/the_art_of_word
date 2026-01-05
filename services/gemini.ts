
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generatePolicyDescription = async (title: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, professional, and slightly bureaucratic 1-sentence description for a policy document titled "${title}". Use Chinese.`,
    });
    return response.text || "正在同步政策数据库...";
  } catch (error) {
    console.error("Error generating policy description:", error);
    return "政策详情处于保密状态。";
  }
};
