"use client";

import { useState } from "react";
import ImageUpload from "@/components/ImageUpload";
import NutritionLabel from "@/components/NutritionLabel";
import ChatInterface from "@/components/ChatInterface";
import { NutritionData } from "@/types";

export default function Home() {
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(
    null
  );
  const [foodDescription, setFoodDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = async (base64: string) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64 }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Analysis failed");
      }

      const data = await response.json();
      setNutritionData(data.nutrition);
      setFoodDescription(data.description);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to analyze image";
      setError(message);
      console.error("Analysis error:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center flex-shrink-0">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">
              Food Analyzer
            </h1>
            <p className="text-xs text-slate-500">
              AI-powered nutrition analysis
            </p>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Upload section */}
        <section className="max-w-2xl mx-auto mb-8">
          <ImageUpload
            onImageSelect={handleImageSelect}
            isAnalyzing={isAnalyzing}
          />

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              <span className="font-medium">Error:</span> {error}
            </div>
          )}
        </section>

        {/* Results section */}
        {nutritionData && (
          <section className="animate-in fade-in duration-500">
            {/* Food name header */}
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">
                {nutritionData.foodName}
              </h2>
              {foodDescription && (
                <p className="text-slate-600 mt-1 max-w-xl mx-auto">
                  {foodDescription}
                </p>
              )}
            </div>

            {/* Nutrition label + Chat side by side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Nutrition Label */}
              <div className="flex justify-center lg:justify-end">
                <NutritionLabel data={nutritionData} />
              </div>

              {/* Chat */}
              <div className="flex justify-center lg:justify-start">
                <div className="w-full max-w-md">
                  <ChatInterface
                    nutritionData={nutritionData}
                    foodDescription={foodDescription}
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Empty state when no results */}
        {!nutritionData && !isAnalyzing && (
          <div className="text-center py-12 text-slate-400">
            <p className="text-sm">
              Upload a food photo to see its nutrition facts and chat about it
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
