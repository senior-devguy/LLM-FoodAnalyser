import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

const ANALYSIS_PROMPT = `You are an expert nutritionist and food scientist. Analyze the food in this image and provide detailed nutritional information.

Identify the food item(s) and estimate realistic nutritional values per serving. Be as accurate as possible based on visual assessment of portion size, ingredients, and preparation method.

You MUST respond with ONLY valid JSON in this exact format (no markdown, no code fences, just raw JSON):
{
  "foodName": "Name of the food item",
  "description": "Brief 1-2 sentence description of the food, including notable ingredients or preparation method",
  "servingSize": "e.g. 1 cup (240g)",
  "servingsPerContainer": "e.g. 1 or About 2",
  "calories": 0,
  "totalFat": 0,
  "saturatedFat": 0,
  "transFat": 0,
  "cholesterol": 0,
  "sodium": 0,
  "totalCarbs": 0,
  "dietaryFiber": 0,
  "totalSugars": 0,
  "addedSugars": 0,
  "protein": 0,
  "vitaminD": 0,
  "calcium": 0,
  "iron": 0,
  "potassium": 0
}

Units:
- calories: kcal
- totalFat, saturatedFat, transFat: grams
- cholesterol: milligrams
- sodium: milligrams
- totalCarbs, dietaryFiber, totalSugars, addedSugars: grams
- protein: grams
- vitaminD: micrograms (mcg)
- calcium: milligrams
- iron: milligrams
- potassium: milligrams

Provide realistic estimated values. If you cannot identify the food, use your best guess. All numeric values should be numbers (not strings).`;

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json();

    if (!image) {
      return NextResponse.json(
        { error: "No image provided" },
        { status: 400 }
      );
    }

    const response = await getOpenAI().chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: ANALYSIS_PROMPT },
            {
              type: "image_url",
              image_url: {
                url: image.startsWith("data:")
                  ? image
                  : `data:image/jpeg;base64,${image}`,
                detail: "high",
              },
            },
          ],
        },
      ],
      max_tokens: 1000,
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "No response from AI" },
        { status: 500 }
      );
    }

    // Parse the JSON response, stripping any markdown fences if present
    let cleaned = content.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
    }

    const data = JSON.parse(cleaned);

    return NextResponse.json({
      nutrition: {
        foodName: data.foodName,
        servingSize: data.servingSize,
        servingsPerContainer: data.servingsPerContainer || "1",
        calories: data.calories,
        totalFat: data.totalFat,
        saturatedFat: data.saturatedFat,
        transFat: data.transFat,
        cholesterol: data.cholesterol,
        sodium: data.sodium,
        totalCarbs: data.totalCarbs,
        dietaryFiber: data.dietaryFiber,
        totalSugars: data.totalSugars,
        addedSugars: data.addedSugars,
        protein: data.protein,
        vitaminD: data.vitaminD,
        calcium: data.calcium,
        iron: data.iron,
        potassium: data.potassium,
      },
      description: data.description,
    });
  } catch (error: unknown) {
    console.error("Analysis error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to analyze image";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
