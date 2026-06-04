import React from "react";

interface HeaderProps {
  onExportGLB: () => void;
  onSubmitDesign: () => void;
  currentMode: "creative" | "ai";
  onSwitchMode: (mode: "creative" | "ai") => void;
}

export default function Header({
  onExportGLB,
  onSubmitDesign,
  currentMode,
  onSwitchMode,
}: HeaderProps) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "16px 24px",
        background: "#ffffff",
        borderBottom: "1px solid #eee",
        boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
        zIndex: 20,
        position: "relative",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 700 }}>
          Shoe Configurator
        </h1>
        <div
          style={{
            display: "flex",
            background: "#f3f4f6",
            padding: "4px",
            borderRadius: "8px",
          }}
        >
          <button
            onClick={() => onSwitchMode("creative")}
            style={{
              padding: "6px 16px",
              borderRadius: "6px",
              border: "none",
              background:
                currentMode === "creative" ? "#ffffff" : "transparent",
              boxShadow:
                currentMode === "creative"
                  ? "0 1px 3px rgba(0,0,0,0.1)"
                  : "none",
              color: currentMode === "creative" ? "#000" : "#666",
              fontSize: "0.9rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            Creative
          </button>
          <button
            onClick={() => onSwitchMode("ai")}
            style={{
              padding: "6px 16px",
              borderRadius: "6px",
              border: "none",
              background: currentMode === "ai" ? "#ffffff" : "transparent",
              boxShadow:
                currentMode === "ai" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
              color: currentMode === "ai" ? "#000" : "#666",
              fontSize: "0.9rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            AI Panel
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12 }}>
        <button
          onClick={onExportGLB}
          style={{
            padding: "8px 16px",
            borderRadius: 6,
            border: "none",
            background: "#000",
            color: "#fff",
            fontSize: "0.85rem",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Export GLB
        </button>
        <button
          onClick={onSubmitDesign}
          style={{
            padding: "8px 16px",
            borderRadius: 6,
            border: "none",
            background: "#0070f3",
            color: "#fff",
            fontSize: "0.85rem",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Submit Design
        </button>
      </div>
    </div>
  );
}
