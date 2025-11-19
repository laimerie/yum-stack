import { GoogleGenAI, Type, Schema } from "@google/genai";

// Initialize Gemini Client
// Note: In a real production app, this key should come from a secure backend proxy.
// For this frontend-only demo, we rely on the process.env injection.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelId = "gemini-2.5-flash";

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    material_tags_array: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A comprehensive list of search tags including specific names, categories, and synonyms. Example: ['豚バラ', '豚肉', '肉'] for pork belly.",
    },
    material_details_json: {
      type: Type.OBJECT,
      description: "A key-value map of ingredients and their quantities/notes extracted from the text.",
      properties: {}, // Allow dynamic keys
    },
  },
  required: ["material_tags_array", "material_details_json"],
};

export const analyzeVideoDescription = async (
  title: string,
  description: string
): Promise<{ tags: string[]; details: any }> => {
  try {
    const prompt = `
      You are a professional chef assistant. 
      Analyze the following cooking video metadata to create search tags and an ingredient list.

      Title: ${title}
      Description: ${description}

      ---
      YOUR TASK:
      1. Extract ingredients into a structured object (material_details_json).
      2. Create a "Search Tag List" (material_tags_array) following these expansion rules:
         - **Specific Name**: Keep the specific cut or type (e.g., "豚バラ", "鶏むね").
         - **Category/General Name**: Add the parent category (e.g., add "豚肉" for pork belly, add "きのこ" for shiitake).
         - **Synonyms/Variations**: Add common Hiragana/Katakana variations if widely used (e.g., "玉ねぎ" AND "タマネギ", "ナス" AND "茄子").
         - **Exclude**: Do not include basic seasonings like Salt, Pepper, Water, Oil, Soy Sauce unless they are the main feature.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "You are an expert at creating search indexes for cooking. Your goal is to maximize search hit rates by including specific names, general categories, and common synonyms in the tags array.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const data = JSON.parse(text);
    return {
      tags: data.material_tags_array || [],
      details: data.material_details_json || {},
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Fallback for demo purposes if API fails or key is invalid
    return {
      tags: ["解析エラー"],
      details: { error: "動画情報を解析できませんでした" },
    };
  }
};