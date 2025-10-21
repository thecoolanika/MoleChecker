
import { GoogleGenAI } from "@google/genai";
import type { AnalysisResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = 'gemini-2.5-flash';

const prompt = `
You are an expert AI dermatology assistant. Your purpose is to analyze an image of a skin mole and provide a preliminary risk assessment. This is not a medical diagnosis.

Analyze the provided image of a skin mole based on common dermatological visual cues (Asymmetry, Border, Color, Diameter, Evolving - ABCDEs).

Your response MUST be a single, valid JSON object with no other text before or after it. The JSON object should have the following structure:
{
  "riskLevel": "Low Risk" | "Moderate Concern" | "High Priority",
  "analysis": "A brief, clear analysis of the mole's visual characteristics. Mention aspects like border irregularity, color variation, and symmetry. Keep it under 100 words.",
  "recommendation": "A concise, actionable recommendation for the user. For 'Low Risk', suggest monitoring. For 'Moderate Concern', suggest monitoring closely and consulting a doctor if changes occur. For 'High Priority', strongly advise consulting a dermatologist soon."
}

Based on the image, classify the mole into one of the three risk levels and provide the analysis and recommendation.
`;

export async function analyzeMoleImage(base64Image: string): Promise<AnalysisResult> {
  try {
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image.split(',')[1],
      },
    };

    const textPart = {
      text: prompt,
    };

    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: [imagePart, textPart] },
    });

    const jsonString = response.text.trim().replace(/^```json\n?/, '').replace(/\n?```$/, '');

    const result: AnalysisResult = JSON.parse(jsonString);

    if (!result.riskLevel || !result.analysis || !result.recommendation) {
        throw new Error("Invalid response structure from AI model.");
    }
    
    return result;

  } catch (error) {
    console.error("Error analyzing image with Gemini API:", error);
    throw new Error("Failed to analyze the mole image. The AI model may be temporarily unavailable.");
  }
}
