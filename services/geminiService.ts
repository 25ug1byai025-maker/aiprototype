
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, ToneType } from "../types";

export const analyzeText = async (text: string, tone: ToneType): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Analyze and correct the following text with a ${tone} tone: "${text}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          improvedText: {
            type: Type.STRING,
            description: "The fully corrected and improved version of the text.",
          },
          corrections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING },
                replacement: { type: Type.STRING },
                explanation: { type: Type.STRING },
                type: { 
                    type: Type.STRING,
                    description: "One of: grammar, spelling, punctuation, style, clarity"
                }
              },
              required: ["original", "replacement", "explanation", "type"]
            }
          },
          overallFeedback: {
            type: Type.STRING,
            description: "A short summary of the improvements made."
          },
          readabilityScore: {
            type: Type.NUMBER,
            description: "A score from 0-100 indicating how easy the text is to read."
          }
        },
        required: ["improvedText", "corrections", "overallFeedback", "readabilityScore"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text || "{}");
    return result as AnalysisResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Could not process the text analysis.");
  }
};
