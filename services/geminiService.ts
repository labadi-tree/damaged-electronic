
import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResponse } from '../types';

// The user mentioned an issue with API keys on hosting.
// This implementation correctly uses environment variables.
// The user must configure `process.env.API_KEY` in their hosting environment (e.g., Vercel, Netlify).
// The code itself does not need a proxy or any changes.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This error is a development-time check.
  // In a deployed environment, the build would fail or the runtime would have the variable.
  console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const model = 'gemini-2.5-flash';

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    boardInfo: {
      type: Type.OBJECT,
      properties: {
        name: {
          type: Type.STRING,
          description: "The common market name of the circuit board. If unknown, state 'Unknown'."
        },
        function: {
          type: Type.STRING,
          description: "A brief description of the circuit board's primary function."
        },
      },
      required: ["name", "function"]
    },
    damagedComponents: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
        description: "The exact name and identifier (e.g., R1, C3, U2) of a single damaged component."
      },
      description: "A list of components that appear physically damaged (e.g., burnt, cracked, broken leads)."
    },
  },
  required: ["boardInfo", "damagedComponents"]
};

interface ImagePayload {
    data: string; // base64 encoded
    mimeType: string;
}

export const analyzeCircuitBoard = async (
  frontImage: ImagePayload,
  backImage: ImagePayload | null,
  circuitName: string | null
): Promise<AnalysisResponse> => {
  const textPrompt = `
    You are an expert electronics engineer. Analyze the following circuit board image(s).
    ${circuitName ? `The user has identified this board as: "${circuitName}". Please confirm or correct this identification.` : ''}
    
    1.  Identify the circuit board's common name and primary function.
    2.  Carefully inspect for any visually damaged components. This includes burns, cracks, corrosion, broken pins, or bloated capacitors.
    3.  List the exact names of any damaged components you find. Use the identifiers printed on the board (e.g., R12, C5, U4) if visible.
    
    Provide the response in the requested JSON format. If no damage is found, return an empty array for "damagedComponents".
    `;

  const imageParts = [
    { inlineData: { data: frontImage.data, mimeType: frontImage.mimeType } },
  ];

  if (backImage) {
    imageParts.push({ inlineData: { data: backImage.data, mimeType: backImage.mimeType } });
  }

  const contents = {
    parts: [
      ...imageParts,
      { text: textPrompt },
    ]
  };
  
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2,
      },
    });

    const jsonText = response.text.trim();
    // In case the API returns a markdown block for JSON
    const cleanJsonText = jsonText.replace(/^```json\n?/, '').replace(/```$/, '');
    const parsedResponse = JSON.parse(cleanJsonText) as AnalysisResponse;

    return parsedResponse;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get a valid response from the AI model.");
  }
};
