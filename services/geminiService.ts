import { GoogleGenAI, Type } from "@google/genai";
import { FitAnalysis } from "../types";

// Helper to remove data URL prefix for API
const cleanBase64 = (dataUrl: string) => {
  return dataUrl.split(',')[1];
};

export const analyzeFit = async (userImageBase64: string, clothImageBase64: string): Promise<FitAnalysis> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are a professional fashion stylist and tailor AI named 'FitChecker'.
    Analyze these two images:
    1. A full-body photo of a user.
    2. A photo of a clothing item.

    Your task is to predict how well this clothing item fits the user's body type and style.
    
    Provide a structured analysis focusing on:
    - Shoulder fit compatibility
    - Length appropriateness
    - Overall style harmony (color, vibe, silhouette)
    
    Be honest but encouraging. If the fit seems off, explain why.

    IMPORTANT: Provide the 'comment' and 'recommendation' fields in KOREAN language.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64(userImageBase64),
            },
          },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64(clothImageBase64),
            },
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            shoulderFit: { type: Type.INTEGER, description: "Rating from 1 to 5 (5 is perfect)" },
            lengthFit: { type: Type.INTEGER, description: "Rating from 1 to 5 (5 is perfect)" },
            overallMatch: { type: Type.INTEGER, description: "Rating from 1 to 5 (5 is perfect)" },
            comment: { type: Type.STRING, description: "A concise 2-sentence evaluation of the fit in Korean." },
            recommendation: { type: Type.STRING, description: "A specific styling tip or size recommendation in Korean." },
          },
          required: ["shoulderFit", "lengthFit", "overallMatch", "comment", "recommendation"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as FitAnalysis;
    } else {
      throw new Error("No analysis received from AI.");
    }
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Fallback mock data in case of API failure for demo stability
    return {
      shoulderFit: 4,
      lengthFit: 3,
      overallMatch: 4,
      comment: "API 연결에 문제가 발생했습니다. 하지만 일반적으로 이 스타일은 대부분의 체형에 무난하게 잘 어울립니다.",
      recommendation: "인터넷 연결 상태나 API 키를 확인해주세요.",
    };
  }
};

export const generateTryOnImage = async (userImageBase64: string, clothImageBase64: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: 'Generate a high-quality, photorealistic image of the person from the first image wearing the clothing item from the second image. Maintain the person\'s original pose, body shape, and background. Replace their original outfit with the new clothing item naturally, ensuring correct fit, lighting, and shadows.'
          },
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64(userImageBase64),
            },
          },
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64(clothImageBase64),
            },
          },
        ],
      },
      config: {
        // gemini-2.5-flash-image does not support responseMimeType or responseSchema
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64EncodeString = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    throw new Error("No image data generated.");
  } catch (error) {
    console.error("Gemini Image Generation Error:", error);
    throw error;
  }
};