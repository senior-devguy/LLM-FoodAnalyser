"use client";

import { NutritionData } from "@/types";

interface NutritionLabelProps {
  data: NutritionData;
}

// FDA Daily Values for % DV calculation
const DAILY_VALUES = {
  totalFat: 78, // g
  saturatedFat: 20, // g
  cholesterol: 300, // mg
  sodium: 2300, // mg
  totalCarbs: 275, // g
  dietaryFiber: 28, // g
  addedSugars: 50, // g
  vitaminD: 20, // mcg
  calcium: 1300, // mg
  iron: 18, // mg
  potassium: 4700, // mg
  protein: 50, // g
};

function dvPercent(value: number, dailyValue: number): number {
  return Math.round((value / dailyValue) * 100);
}

export default function NutritionLabel({ data }: NutritionLabelProps) {
  return (
    <div className="nutrition-label bg-white border-2 border-black p-1 w-full max-w-[300px] mx-auto text-black text-sm">
      {/* Title */}
      <div className="text-[2rem] font-extrabold leading-none tracking-tight">
        Nutrition Facts
      </div>

      {/* Divider below title */}
      <div className="border-b border-black mt-0.5 mb-0.5" />

      {/* Servings info */}
      <div className="flex justify-between text-[0.8rem]">
        <span className="font-bold">
          {data.servingsPerContainer
            ? `${data.servingsPerContainer} servings per container`
            : "1 serving per container"}
        </span>
      </div>
      <div className="flex justify-between items-baseline text-[0.8rem]">
        <span className="font-extrabold text-[0.95rem]">Serving size</span>
        <span className="font-extrabold text-[0.95rem]">
          {data.servingSize}
        </span>
      </div>

      {/* Thick bar */}
      <div className="bg-black h-[8px] mt-1 mb-0.5" />

      {/* Amount per serving / Calories */}
      <div className="text-[0.7rem] font-extrabold leading-tight">
        Amount per serving
      </div>
      <div className="flex justify-between items-baseline">
        <span className="text-[1.6rem] font-extrabold leading-none">
          Calories
        </span>
        <span className="text-[1.6rem] font-extrabold leading-none">
          {data.calories}
        </span>
      </div>

      {/* Medium thick bar */}
      <div className="bg-black h-[4px] mt-0.5" />

      {/* % Daily Value header */}
      <div className="text-right text-[0.7rem] font-extrabold border-b border-black pb-0.5">
        % Daily Value*
      </div>

      {/* Nutrient rows */}
      <NutrientRow
        label="Total Fat"
        value={`${data.totalFat}g`}
        percent={dvPercent(data.totalFat, DAILY_VALUES.totalFat)}
        bold
      />
      <NutrientRow
        label="Saturated Fat"
        value={`${data.saturatedFat}g`}
        percent={dvPercent(data.saturatedFat, DAILY_VALUES.saturatedFat)}
        indent
      />
      <NutrientRow
        label="Trans Fat"
        value={`${data.transFat}g`}
        indent
      />
      <NutrientRow
        label="Cholesterol"
        value={`${data.cholesterol}mg`}
        percent={dvPercent(data.cholesterol, DAILY_VALUES.cholesterol)}
        bold
      />
      <NutrientRow
        label="Sodium"
        value={`${data.sodium}mg`}
        percent={dvPercent(data.sodium, DAILY_VALUES.sodium)}
        bold
      />
      <NutrientRow
        label="Total Carbohydrate"
        value={`${data.totalCarbs}g`}
        percent={dvPercent(data.totalCarbs, DAILY_VALUES.totalCarbs)}
        bold
      />
      <NutrientRow
        label="Dietary Fiber"
        value={`${data.dietaryFiber}g`}
        percent={dvPercent(data.dietaryFiber, DAILY_VALUES.dietaryFiber)}
        indent
      />
      <NutrientRow
        label="Total Sugars"
        value={`${data.totalSugars}g`}
        indent
      />
      <NutrientRow
        label="Includes Added Sugars"
        value={`${data.addedSugars}g`}
        percent={dvPercent(data.addedSugars, DAILY_VALUES.addedSugars)}
        doubleIndent
      />
      <NutrientRow
        label="Protein"
        value={`${data.protein}g`}
        percent={dvPercent(data.protein, DAILY_VALUES.protein)}
        bold
      />

      {/* Thick bar before vitamins/minerals */}
      <div className="bg-black h-[8px] mt-0" />

      {/* Vitamins and minerals */}
      <NutrientRow
        label="Vitamin D"
        value={`${data.vitaminD}mcg`}
        percent={dvPercent(data.vitaminD, DAILY_VALUES.vitaminD)}
      />
      <NutrientRow
        label="Calcium"
        value={`${data.calcium}mg`}
        percent={dvPercent(data.calcium, DAILY_VALUES.calcium)}
      />
      <NutrientRow
        label="Iron"
        value={`${data.iron}mg`}
        percent={dvPercent(data.iron, DAILY_VALUES.iron)}
      />
      <NutrientRow
        label="Potassium"
        value={`${data.potassium}mg`}
        percent={dvPercent(data.potassium, DAILY_VALUES.potassium)}
        lastRow
      />

      {/* Medium thick bar */}
      <div className="bg-black h-[4px] mt-0" />

      {/* Footnote */}
      <div className="text-[0.65rem] leading-tight pt-1 pb-0.5">
        <span>
          * The % Daily Value (DV) tells you how much a nutrient in a serving of
          food contributes to a daily diet. 2,000 calories a day is used for
          general nutrition advice.
        </span>
      </div>
    </div>
  );
}

interface NutrientRowProps {
  label: string;
  value: string;
  percent?: number;
  bold?: boolean;
  indent?: boolean;
  doubleIndent?: boolean;
  lastRow?: boolean;
}

function NutrientRow({
  label,
  value,
  percent,
  bold,
  indent,
  doubleIndent,
  lastRow,
}: NutrientRowProps) {
  return (
    <div
      className={`flex justify-between text-[0.8rem] leading-snug ${
        lastRow ? "" : "border-b border-black"
      } py-[1px]`}
    >
      <span
        className={`${indent ? "pl-4" : ""} ${doubleIndent ? "pl-8" : ""}`}
      >
        <span className={bold ? "font-extrabold" : ""}>{label}</span>{" "}
        <span>{value}</span>
      </span>
      {percent !== undefined && (
        <span className="font-extrabold">{percent}%</span>
      )}
    </div>
  );
}
