import React, { useState } from "react";
import { LayerConfig } from "@/types";

interface AIModeViewProps {
  parts: string[];
  onApplyDesign: (part: string, design: Partial<LayerConfig>) => void;
  onShowModel: () => void;
  showModel: boolean;
  children: React.ReactNode;
}

const DEFAULT_PROMPTS = [
  "Red leather with gold stitching",
  "Blue denim texture",
  "Futuristic metal finish",
  "Camo pattern with black accents",
];

export default function AIModeView({
  parts,
  onApplyDesign,
  onShowModel,
  showModel,
  children,
}: AIModeViewProps) {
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

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        background: "#f3f4f6",
      }}
    >
      {/* Top Bar: Prompts & Objects */}
      <div
        style={{
          background: "rgba(255,255,255,0.9)",
          padding: "16px",
          borderBottom: "1px solid #eee",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          zIndex: 10,
        }}
      >
        {/* Row 1: Prompts */}
        <div
          style={{
            display: "flex",
            gap: 12,
            overflowX: "auto",
            paddingBottom: 4,
          }}
        >
          {DEFAULT_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => setCustomPrompt(prompt)}
              disabled={isGenerating}
              style={{
                padding: "8px 16px",
                borderRadius: 20,
                border: "1px solid #e5e7eb",
                background: customPrompt === prompt ? "#eff6ff" : "#fff",
                borderColor: customPrompt === prompt ? "#3b82f6" : "#e5e7eb",
                fontSize: "0.85rem",
                cursor: "pointer",
                whiteSpace: "nowrap",
                color: customPrompt === prompt ? "#1d4ed8" : "#374151",
                transition: "all 0.2s",
                boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
              }}
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Row 2: Objects Selection */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            overflowX: "auto",
            paddingBottom: 4,
          }}
        >
          <button
            onClick={handleSelectAll}
            style={{
              background: "none",
              border: "none",
              color: "#0070f3",
              cursor: "pointer",
              fontSize: "0.85rem",
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            {selectedParts.length === parts.length
              ? "Deselect All"
              : "Select All"}
          </button>
          <div style={{ width: 1, height: 20, background: "#e5e7eb" }} />

          {parts.map((part) => (
            <label
              key={part}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                cursor: "pointer",
                whiteSpace: "nowrap",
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

      {/* Center: Canvas (Children) */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        {children}

        {/* Success Message Overlay */}
        {generatedDesign && (
          <div
            style={{
              position: "absolute",
              top: 20,
              left: "50%",
              transform: "translateX(-50%)",
              background: "#ecfdf5",
              color: "#065f46",
              padding: "8px 16px",
              borderRadius: 20,
              fontSize: "0.9rem",
              border: "1px solid #a7f3d0",
              boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
              animation: "fadeInDown 0.5s ease-out",
              zIndex: 20,
            }}
          >
            ✓ Applied "{generatedDescription}" to {selectedParts.length} objects
          </div>
        )}
      </div>

      {/* Bottom Bar: Input & Generate */}
      <div
        style={{
          background: "rgba(255,255,255,0.9)",
          padding: "16px",
          borderTop: "1px solid #eee",
          display: "flex",
          gap: 16,
          alignItems: "flex-start",
          zIndex: 10,
        }}
      >
        <textarea
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          placeholder="Describe your custom style here..."
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: 8,
            border: "1px solid #e5e7eb",
            height: 60,
            fontSize: "0.95rem",
            resize: "none",
            fontFamily: "inherit",
          }}
        />
        <button
          onClick={() => handleGenerate(customPrompt)}
          disabled={
            isGenerating || !customPrompt.trim() || selectedParts.length === 0
          }
          style={{
            height: 60,
            padding: "0 32px",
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
            fontSize: "1rem",
            display: "flex",
            alignItems: "center",
            gap: 8,
            transition: "all 0.2s",
          }}
        >
          {isGenerating ? (
            <>
              <span style={{ animation: "spin 1s linear infinite" }}>⟳</span>
            </>
          ) : (
            "Generate"
          )}
        </button>
      </div>

      <style>{`
        @keyframes fadeInDown {
            from { opacity: 0; transform: translate(-50%, -20px); }
            to { opacity: 1; transform: translate(-50%, 0); }
        }
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
