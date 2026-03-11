import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Food Analyzer - AI Nutrition Facts",
  description:
    "Upload a photo of your food and get instant AI-powered nutritional analysis with an FDA-style nutrition label.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
