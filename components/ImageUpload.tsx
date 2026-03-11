"use client";

import { useState, useRef, useCallback } from "react";

interface ImageUploadProps {
  onImageSelect: (base64: string) => void;
  isAnalyzing: boolean;
}

export default function ImageUpload({
  onImageSelect,
  isAnalyzing,
}: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        alert("Please upload an image file.");
        return;
      }

      if (file.size > 20 * 1024 * 1024) {
        alert("Image must be under 20MB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setPreview(base64);
        onImageSelect(base64);
      };
      reader.readAsDataURL(file);
    },
    [onImageSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="w-full">
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300
          ${
            isDragging
              ? "drop-active border-blue-500 bg-blue-50 scale-[1.02]"
              : "border-slate-300 bg-white hover:border-blue-400 hover:bg-slate-50"
          }
          ${isAnalyzing ? "pointer-events-none opacity-70" : ""}
          ${preview ? "p-3" : "p-8 sm:p-12"}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Food preview"
              className="w-full max-h-64 object-contain rounded-xl"
            />
            {isAnalyzing && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl">
                <div className="flex flex-col items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 bg-white rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-3 h-3 bg-white rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-3 h-3 bg-white rounded-full animate-bounce" />
                  </div>
                  <span className="text-white font-medium text-sm">
                    Analyzing your food...
                  </span>
                </div>
              </div>
            )}
            {!isAnalyzing && (
              <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full">
                Click to change photo
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
              <svg
                className="w-8 h-8 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-700">
                Upload a photo of your food
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Drag and drop or click to browse
              </p>
            </div>
            <p className="text-xs text-slate-400">
              Supports JPG, PNG, WebP up to 20MB
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
