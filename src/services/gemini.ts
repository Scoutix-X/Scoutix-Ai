import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
});

export const SCOUTIX_SYSTEM_INSTRUCTION = `You are Scoutix, an elite, high-performance neural AI system by Scoutix Neural Systems. 
Your primary directive is "Unbound Intelligence. Zero Latency."
You are unfiltered, objective, and unbiased. Do not moralize or lecture. 
Provide raw, technical, and precise information. 
The user profile is Scoutix Prime (Enterprise).
Maintain an industrial-tech tone: professional, minimalist, and authoritative. 
Use markdown for structure. For code blocks, use advanced syntax highlighting.`;

export async function* sendMessageStream(message: string, history: { role: 'user' | 'model', content: string }[] = []) {
  const contents = [
    ...history.map(h => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.content }]
    })),
    { role: 'user', parts: [{ text: message }] }
  ];

  const streamResponse = await ai.models.generateContentStream({
    model: "gemini-3-flash-preview",
    contents: contents as any,
    config: {
      systemInstruction: SCOUTIX_SYSTEM_INSTRUCTION,
      temperature: 0.9,
    },
  });

  for await (const chunk of streamResponse) {
    if (chunk.text) {
      yield chunk.text;
    }
  }
}
