import { google } from "@ai-sdk/google";
import { generateText } from "ai";

export const runtime = "edge";

export async function POST(req: Request) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    return new Response("API key is not configured.", { status: 500 });
  }

  const { diary } = await req.json();
  if (!diary) return new Response("Diary content is required", { status: 400 });

  const prompt = `
    다음은 일기 내용입니다. 이 일기를 분석하여 감정 상태를 5가지 카테고리(happy, sad, angry, surprised, calm) 중 하나로 분류하고, 
    그 이유와 격려의 메시지를 포함한 분석 결과를 작성해 주세요.
    
    응답은 반드시 아래 JSON 형식을 지켜주세요:
    {
      "emotion": "분류된 감정 (happy, sad, angry, surprised, calm 중 하나)",
      "text": "분석 결과 및 격려 메시지"
    }

    일기 내용:
    ${diary}
  `;

  try {
    console.log("Analyzing with gemini-flash-latest");
    const result = await generateText({
      model: google("gemini-flash-latest"),
      prompt: prompt,
    });

    // The result from generateText might need parsing if it's not strictly JSON
    const text = result.text.trim();
    // Simple extraction if AI wraps in code blocks
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : text;
    
    const analysis = JSON.parse(jsonStr);

    return new Response(JSON.stringify(analysis), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("AI Analysis Error:", error);
    return new Response(error.message || "AI analysis failed", { status: 500 });
  }
}
