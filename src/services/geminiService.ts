import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface GenerationParams {
  topic: string;
  platform: string;
  audience: string;
  tone: string;
  goal: string;
  contentType: string;
  niche: string;
  style: string;
  length: 'Short' | 'Medium' | 'Long';
  vocabulary: 'Business' | 'Influencer' | 'Casual';
}

export const geminiService = {
  async generateContent(params: GenerationParams) {
    const prompt = `
      Generate high-quality social media content based on the following details:
      Topic: ${params.topic}
      Niche: ${params.niche}
      Writing Style/Format: ${params.style}
      Platform: ${params.platform}
      Audience: ${params.audience}
      Tone: ${params.tone}
      Goal: ${params.goal}
      Content Type: ${params.contentType}
      Desired Length: ${params.length}
      Vocabulary Style: ${params.vocabulary}

      Platform-Specific Behaviors & Tone:
      - LinkedIn: Use ${params.vocabulary === 'Business' ? 'high-level corporate terminology (e.g., "leveraging", "synergy", "KPIs", "strategic alignment", "value-add")' : 'thought-leader influencer language (e.g., "unpopular opinion", "here is what I learned", "game-changer", "scaling", "hustle")'}. Focus on professional growth and industry insights. Use bullet points for readability.
      - Reddit: Be conversational, slightly skeptical, and community-focused. Avoid "marketing-speak". Use "business words" only if the subreddit is professional (e.g., r/entrepreneur). Otherwise, be authentic, direct, and use platform-specific slang if appropriate.
      - Instagram/Facebook: Use engaging, visual-first language. Focus on storytelling, emotional connection, and community building.
      - Twitter/X: Be punchy, concise, and use "hooks" at the start. Use threads for "Long" content.

      Formatting Instructions:
      - Length: Strictly follow the "${params.length}" requirement. 
        - Short: 1-2 punchy sentences or a single short paragraph.
        - Medium: 3-5 sentences or a few bullet points.
        - Long: Detailed breakdown, multi-paragraph, or a long thread.
      - Highlights: Use **bolding** for key points, power words, or strong opinions to make the content "pop" and be easily scannable.
      - Structure: Use bullet points (•) for lists or key takeaways.

      Specific Instructions:
      - POV (Point of View): If Style is "POV", the content MUST have a strong, distinct voice. Don't just state facts; share a perspective, a challenge, or a unique insight.
      - Personal Story: Include a narrative hook, a specific moment of conflict or realization, and a clear lesson learned.

      Please provide:
      1. The main content (post/caption/thread).
      2. 3-5 relevant hashtags.
      3. A brief explanation of the strategy used for this specific platform and audience.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
        },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            content: { type: Type.STRING, description: "The main social media content" },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Relevant hashtags" },
            strategy: { type: Type.STRING, description: "Brief explanation of the strategy" },
          },
          required: ["content", "hashtags", "strategy"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  },

  async researchTopic(topic: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Research the latest trends, key facts, and current discussions about the topic: "${topic}". Provide a concise summary for social media content creation.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    return response.text;
  },

  async generateImage(prompt: string, size: "1K" | "2K" | "4K" = "1K") {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-image-preview",
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: size,
        },
        tools: [{ googleSearch: {} }],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated");
  },
};
