import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

const GEMINI_MODEL = "gemini-3-flash-preview";

export const analyzeAudio = async (file: File): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Convert File to Base64
  const base64Data = await fileToGenerativePart(file);

  const prompt = `
    Analyze this audio track as a professional mixing and mastering engineer. 
    Provide a detailed technical breakdown including:
    1. A commercial readiness score (0-100).
    2. Genre, BPM, Key, Danceability, Energy, Valence.
    3. Technical metrics (Loudness in LUFS, Stereo Width %).
    4. Sonic characteristics (Bass, Treble, Width, Dynamics, Vocals, Instrumentation) scaled 0-100.
    5. Specific timestamped tips pointing out mix flaws (mud, harshness, phase issues) or good moments.
    
    If the audio is silent or invalid, return a low score and explain in the summary.
  `;

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      score: { type: Type.NUMBER, description: "Overall commercial readiness score 0-100" },
      genre: { type: Type.STRING },
      bpm: { type: Type.NUMBER },
      key: { type: Type.STRING },
      danceability: { type: Type.NUMBER, description: "0-100" },
      energy: { type: Type.NUMBER, description: "0-100" },
      valence: { type: Type.NUMBER, description: "Mood positivity 0-100" },
      loudness: { type: Type.STRING, description: "e.g., -14 LUFS" },
      stereoWidth: { type: Type.STRING, description: "e.g., 110%" },
      sonicCharacteristics: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            A: { type: Type.NUMBER, description: "Value 0-100" },
            fullMark: { type: Type.NUMBER, description: "Always 100" },
          },
          required: ["subject", "A", "fullMark"],
        },
      },
      tips: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            timestamp: { type: Type.STRING, description: "MM:SS format" },
            seconds: { type: Type.NUMBER, description: "Time in seconds" },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            type: { type: Type.STRING, enum: ["issue", "suggestion", "praise"] },
          },
          required: ["timestamp", "seconds", "title", "description", "type"],
        },
      },
      summary: { type: Type.STRING },
    },
    required: [
      "score",
      "genre",
      "bpm",
      "key",
      "danceability",
      "energy",
      "valence",
      "loudness",
      "stereoWidth",
      "sonicCharacteristics",
      "tips",
      "summary",
    ],
  };

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type || "audio/mp3",
              data: base64Data,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const json = JSON.parse(text);
    return {
      ...json,
      trackName: file.name,
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze audio. The file might be too large or the format unsupported.");
  }
};

const fileToGenerativePart = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // Remove the Data-URL declaration (e.g. "data:audio/mp3;base64,")
      const base64 = result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
