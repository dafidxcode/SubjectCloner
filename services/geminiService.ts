
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { CharacterProfile } from "../types";

/**
 * Creates a fresh instance of the AI client right before use to ensure
 * the most up-to-date API key is used from the environment.
 */
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeCharacter = async (
  fileBase64: string,
  mimeType: string
): Promise<CharacterProfile> => {
  const ai = getAiClient();
  
  const systemInstruction = `You are an elite Character Designer and Prompt Engineer. 
  Your task is to analyze the provided character/subject image or video frame and extract every detail needed to "clone" them perfectly in other generations.
  
  CRITICAL REQUIREMENT: The generated prompts (nanoBananaPrompt and veo3Prompt) MUST specify:
  1. A FULL BODY shot of the character (head to toe).
  2. A clean, plain, solid white background with NO other elements.
  3. Professional studio lighting.
  
  Output the result in JSON format following this schema:
  - physicalTraits: Detailed description of face, hair, eyes, skin, height, and build.
  - clothing: Exact textures, colors, and layers of clothing.
  - style: Artistic style (e.g., photorealistic, cinematic).
  - lighting: Light source, shadows, and environment mood.
  - expression: Current facial expression.
  - nanoBananaPrompt: A high-fidelity text prompt optimized for image generation including "full body shot, standing, plain solid white background".
  - veo3Prompt: A production-ready cinematic prompt optimized for video generation focusing on motion and consistency, including "full body shot, centered, plain white background".`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: fileBase64, mimeType } },
        { text: "Analyze this character and provide perfect cloning prompts for a full-body white background setup." }
      ]
    },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          physicalTraits: { type: Type.STRING },
          clothing: { type: Type.STRING },
          style: { type: Type.STRING },
          lighting: { type: Type.STRING },
          expression: { type: Type.STRING },
          nanoBananaPrompt: { type: Type.STRING },
          veo3Prompt: { type: Type.STRING },
        },
        required: ["physicalTraits", "clothing", "style", "lighting", "expression", "nanoBananaPrompt", "veo3Prompt"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const generateImageWithNanoBanana = async (prompt: string, aspectRatio: "1:1" | "9:16"): Promise<string> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: { aspectRatio }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

export const generateVideoWithVeo3 = async (prompt: string, aspectRatio: "16:9" | "9:16", referenceImage?: string): Promise<string> => {
  const ai = getAiClient();
  
  const config: any = {
    numberOfVideos: 1,
    resolution: '720p',
    aspectRatio
  };

  const payload: any = {
    model: 'veo-3.1-fast-generate-preview',
    prompt,
    config
  };

  if (referenceImage) {
    payload.image = {
      imageBytes: referenceImage.split(',')[1],
      mimeType: 'image/png'
    };
  }

  let operation = await ai.models.generateVideos(payload);

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 8000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  const videoRes = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!videoRes.ok) {
     const errorBody = await videoRes.text();
     throw new Error(`Video fetch failed: ${videoRes.status} ${errorBody}`);
  }
  const blob = await videoRes.blob();
  return URL.createObjectURL(blob);
};
