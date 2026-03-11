import { NextRequest } from "next/server";
import OpenAI from "openai";

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function POST(request: NextRequest) {
  try {
    const { messages, nutritionContext } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "Messages are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const systemMessage = `You are a friendly, knowledgeable nutrition expert and food scientist. You are having a conversation about a food item that the user uploaded a photo of.

Here is the context about the food that was analyzed:
${nutritionContext || "No food has been analyzed yet."}

You can discuss:
- The nutritional content and what it means for health
- Ingredients and potential allergens
- Cooking methods and how they affect nutrition
- Healthier alternatives or modifications
- Dietary considerations (keto, vegan, gluten-free, etc.)
- Calorie counting and macronutrient ratios
- Vitamins, minerals, and micronutrients
- Food safety and storage
- Recipe suggestions and variations

Be conversational, helpful, and accurate. Use specific numbers from the nutrition data when relevant. Keep responses concise but informative - aim for 2-4 paragraphs max unless the user asks for detailed information.`;

    const stream = await getOpenAI().chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemMessage },
        ...messages,
      ],
      stream: true,
      temperature: 0.7,
      max_tokens: 800,
    });

    const encoder = new TextEncoder();

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
              );
            }
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err) {
          console.error("Stream error:", err);
          controller.error(err);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error: unknown) {
    console.error("Chat error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to process chat";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
