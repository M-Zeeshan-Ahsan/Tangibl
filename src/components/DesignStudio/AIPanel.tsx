import React, { useState } from "react";
import { LayerConfig } from "@/types";

interface AIPanelProps {
  parts: string[];
  onApplyDesign: (part: string, design: Partial<LayerConfig>) => void;
  onShowModel: () => void;
}

const DEFAULT_PROMPTS = [
  "Red leather with gold stitching",
  "Blue denim texture",
  "Futuristic metal finish",
  "Camo pattern with black accents",
];

export default function AIPanel({
  parts,
  onApplyDesign,
  onShowModel,
}: AIPanelProps) {
  const [selectedParts, setSelectedParts] = useState<string[]>([]);
  const [customPrompt, setCustomPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDesign, setGeneratedDesign] =
    useState<Partial<LayerConfig> | null>(null);
  const [generatedDescription, setGeneratedDescription] = useState<
    string | null
  >(null);

  const togglePart = (part: string) => {
    setSelectedParts((prev) =>
      prev.includes(part) ? prev.filter((p) => p !== part) : [...prev, part]
    );
  };

  const handleSelectAll = () => {
    if (selectedParts.length === parts.length) {
      setSelectedParts([]);
    } else {
      setSelectedParts([...parts]);
    }
  };

  const handleGenerate = async (prompt: string) => {
    if (selectedParts.length === 0) {
      alert("Please select at least one object to apply the design.");
      return;
    }

    setIsGenerating(true);
    setGeneratedDesign(null);
    setGeneratedDescription(null);

    // Simulate AI delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Mock response logic based on prompt keywords
    const lowerPrompt = prompt.toLowerCase();
    const update: Partial<LayerConfig> = {};

    if (lowerPrompt.includes("leather")) {
      update.material = "leather";
      update.materialRoughness = 0.5;
    } else if (lowerPrompt.includes("metal")) {
      update.material = "metal";
      update.materialRoughness = 0.2;
    } else if (lowerPrompt.includes("knit") || lowerPrompt.includes("denim")) {
      update.material = "knit";
    } else if (lowerPrompt.includes("synthetic")) {
      update.material = "synthetic";
      update.materialRoughness = 0.3;
    }

    if (lowerPrompt.includes("red")) update.color = "#ff0000";
    else if (lowerPrompt.includes("blue")) update.color = "#0000ff";
    else if (lowerPrompt.includes("gold")) update.color = "#ffd700";
    else if (lowerPrompt.includes("black")) update.color = "#000000";
    else if (lowerPrompt.includes("white")) update.color = "#ffffff";
    else if (lowerPrompt.includes("green")) update.color = "#008000";

    setGeneratedDesign(update);
    setGeneratedDescription(prompt);

    // Auto-apply to selected parts
    selectedParts.forEach((part) => {
      onApplyDesign(part, update);
    });

    setIsGenerating(false);
    onShowModel();
  };

  const handleApply = () => {
    if (!generatedDesign || selectedParts.length === 0) {
      alert("Please select at least one object to apply the design.");
      return;
    }

    selectedParts.forEach((part) => {
      onApplyDesign(part, generatedDesign);
    });

    onShowModel();
    alert(`Design applied to ${selectedParts.length} object(s)!`);
  };

  return (
    <div
      style={{
        width: 340,
        height: "100%",
        background: "#ffffff",
        borderRight: "1px solid #eee",
        display: "flex",
        flexDirection: "column",
        padding: 24,
        fontFamily: "system-ui, sans-serif",
        overflowY: "auto",
      }}
    >
      <h2 style={{ margin: "0 0 24px 0", fontSize: "1.5rem", fontWeight: 700 }}>
        AI Assistant
      </h2>

      {/* Step 1: Prompt Input */}
      <div style={{ marginBottom: 24 }}>
        <label
          style={{
            display: "block",
            marginBottom: 12,
            fontWeight: 600,
            fontSize: "0.9rem",
            color: "#333",
          }}
        >
          1. Select or Enter Prompt
        </label>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 8,
            marginBottom: 16,
          }}
        >
          {DEFAULT_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => setCustomPrompt(prompt)}
              disabled={isGenerating}
              style={{
                padding: "12px",
                borderRadius: 8,
                border: "1px solid #e5e7eb",
                background: customPrompt === prompt ? "#eff6ff" : "#f9fafb",
                borderColor: customPrompt === prompt ? "#3b82f6" : "#e5e7eb",
                fontSize: "0.85rem",
                cursor: "pointer",
                textAlign: "left",
                transition: "all 0.2s",
                color: customPrompt === prompt ? "#1d4ed8" : "#374151",
              }}
              onMouseEnter={(e) => {
                if (customPrompt !== prompt)
                  e.currentTarget.style.background = "#f3f4f6";
              }}
              onMouseLeave={(e) => {
                if (customPrompt !== prompt)
                  e.currentTarget.style.background = "#f9fafb";
              }}
            >
              {prompt}
            </button>
          ))}
        </div>

        <div style={{ marginBottom: 16 }}>
          <textarea
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Or describe your custom style..."
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: 8,
              border: "1px solid #e5e7eb",
              minHeight: 80,
              fontSize: "0.9rem",
              resize: "vertical",
              fontFamily: "inherit",
              lineHeight: 1.5,
            }}
          />
        </div>
      </div>

      {/* Step 2: Object Selection (Always Visible) */}
      <div style={{ marginBottom: 24 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <label style={{ fontWeight: 600, fontSize: "0.9rem", color: "#333" }}>
            2. Target Objects
          </label>
          <button
            onClick={handleSelectAll}
            style={{
              background: "none",
              border: "none",
              color: "#0070f3",
              cursor: "pointer",
              fontSize: "0.85rem",
            }}
          >
            {selectedParts.length === parts.length
              ? "Deselect All"
              : "Select All"}
          </button>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 4,
            border: "1px solid #eee",
            padding: 8,
            borderRadius: 8,
            maxHeight: 200,
            overflowY: "auto",
            marginBottom: 16,
          }}
        >
          {parts.map((part) => (
            <label
              key={part}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "4px 0",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={selectedParts.includes(part)}
                onChange={() => togglePart(part)}
                style={{ accentColor: "#000", width: 16, height: 16 }}
              />
              <span style={{ fontSize: "0.9rem", color: "#444" }}>{part}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        onClick={() => handleGenerate(customPrompt)}
        disabled={
          isGenerating || !customPrompt.trim() || selectedParts.length === 0
        }
        style={{
          width: "100%",
          padding: "14px",
          borderRadius: 8,
          border: "none",
          background:
            isGenerating || !customPrompt.trim() || selectedParts.length === 0
              ? "#9ca3af"
              : "#000",
          color: "#fff",
          fontWeight: 600,
          cursor:
            isGenerating || !customPrompt.trim() || selectedParts.length === 0
              ? "not-allowed"
              : "pointer",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 8,
          fontSize: "1rem",
        }}
      >
        {isGenerating ? (
          <>
            <span style={{ animation: "spin 1s linear infinite" }}>⟳</span>{" "}
            Generating & Applying...
          </>
        ) : (
          "Generate & Apply"
        )}
      </button>

      {generatedDesign && (
        <div
          style={{
            marginTop: 24,
            paddingTop: 24,
            borderTop: "1px solid #eee",
            animation: "fadeIn 0.5s ease-in-out",
          }}
        >
          <div
            style={{
              padding: "12px",
              background: "#ecfdf5",
              color: "#065f46",
              borderRadius: 8,
              fontSize: "0.9rem",
              border: "1px solid #a7f3d0",
            }}
          >
            <strong>Success:</strong> Applied "{generatedDescription}" to{" "}
            {selectedParts.length} objects.
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
