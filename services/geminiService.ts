import { GoogleGenAI } from "@google/genai";
import { Resolution } from '../types';

export const ensureApiKey = async (): Promise<boolean> => {
  const win = window as any;
  if (typeof win.aistudio === 'undefined') {
    console.error('AI Studio environment not detected.');
    return false;
  }
  
  const hasKey = await win.aistudio.hasSelectedApiKey();
  if (!hasKey) {
    try {
      await win.aistudio.openSelectKey();
      return true;
    } catch (e) {
      console.error('User cancelled API key selection or error occurred', e);
      return false;
    }
  }
  return true;
};

interface GenerateFeedParams {
  referenceImages: { base64: string; mimeType: string }[];
  resolution: Resolution;
  aestheticModifier: string;
}

export const generateFeed = async ({
  referenceImages,
  resolution,
  aestheticModifier
}: GenerateFeedParams): Promise<string> => {
  
  // Initialize AI with the key from the environment (injected after selection)
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Convert reference images to inlineData parts
  const imageParts = referenceImages.map(img => ({
    inlineData: {
      data: img.base64,
      mimeType: img.mimeType
    }
  }));

  const fullPrompt = `
    You are a luxury creative director. 
    Task: Create a cohesive 3x3 grid image layout (collage) acting as a high-end Instagram feed (9 posts total arranged in a square).
    
    Aesthetic Direction: ${aestheticModifier}
    
    Requirements:
    1. Use the products/subjects shown in the reference images provided.
    2. Generate a single high-resolution image that looks like a 3x3 grid.
    3. Ensure the grid is visually cohesive but varied (mix of close-ups, lifestyle shots, and artistic product displays).
    4. Do not include UI elements (like likes, comments, or header), just the 9 photos arranged in a grid with thin white spacing between them.
    5. Maintain the highest photorealism and adherence to the selected aesthetic.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          ...imageParts,
          { text: fullPrompt }
        ]
      },
      config: {
        imageConfig: {
          imageSize: resolution, // '1K', '2K', or '4K'
          aspectRatio: '1:1'
        }
      }
    });

    // Extract the image
    // Note: generateContent for images usually puts the image in the parts
    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) throw new Error("No content generated");

    const imagePart = parts.find(p => p.inlineData);
    
    if (imagePart && imagePart.inlineData) {
      return imagePart.inlineData.data;
    }

    throw new Error("No image data found in response");

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};