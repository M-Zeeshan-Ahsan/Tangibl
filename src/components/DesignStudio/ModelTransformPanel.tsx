import React from "react";

interface ModelTransformPanelProps {
  modelRotation: number;
  setModelRotation: (val: number) => void;
  modelPosition: [number, number, number];
  setModelPosition: (val: [number, number, number]) => void;
  modelScale: number;
  setModelScale: (val: number | ((prev: number) => number)) => void;
  envMapIntensity: number;
  setEnvMapIntensity: (val: number) => void;
  onResetView: () => void;
}

export default function ModelTransformPanel({
  modelRotation,
  setModelRotation,
  modelPosition,
  setModelPosition,
  modelScale,
  setModelScale,
  envMapIntensity,
  setEnvMapIntensity,
  onResetView,
}: ModelTransformPanelProps) {
  return (
    <div
      style={{
        width: 300,
        background: "rgba(255,255,255,0.95)",
        padding: 20,
        borderLeft: "1px solid #eee",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 20,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>
        Model Settings
      </h3>

      {/* Rotation */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Rotation Y</span>
          <span style={{ fontSize: "0.75rem", color: "#666" }}>
            {modelRotation}°
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="360"
          value={modelRotation}
          onChange={(e) => setModelRotation(parseInt(e.target.value))}
          style={{ width: "100%", cursor: "pointer" }}
        />
      </div>

      {/* Position */}
      <div>
        <span
          style={{
            display: "block",
            fontSize: "0.85rem",
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          Position (X, Y, Z)
        </span>
        <div style={{ display: "flex", gap: 8 }}>
          {(["x", "y", "z"] as const).map((axis, i) => (
            <div key={axis} style={{ flex: 1 }}>
              <input
                type="number"
                step="0.1"
                value={isNaN(modelPosition[i]) ? "" : modelPosition[i]}
                onChange={(e) => {
                  const newPos = [...modelPosition] as [number, number, number];
                  newPos[i] = parseFloat(e.target.value);
                  setModelPosition(newPos);
                }}
                style={{
                  width: "100%",
                  padding: "6px",
                  borderRadius: 4,
                  border: "1px solid #ddd",
                  fontSize: "0.8rem",
                }}
                placeholder={axis.toUpperCase()}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Scale */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Scale</span>
          <span style={{ fontSize: "0.75rem", color: "#666" }}>
            {modelScale.toFixed(2)}x
          </span>
        </div>
        <input
          type="range"
          min="0.1"
          max="3"
          step="0.1"
          value={modelScale}
          onChange={(e) => setModelScale(parseFloat(e.target.value))}
          style={{ width: "100%", cursor: "pointer" }}
        />
      </div>

      {/* Reflectivity */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>
            Reflectivity
          </span>
          <span style={{ fontSize: "0.75rem", color: "#666" }}>
            {Math.round(envMapIntensity * 100)}%
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="3"
          step="0.1"
          value={envMapIntensity}
          onChange={(e) => setEnvMapIntensity(parseFloat(e.target.value))}
          style={{ width: "100%", cursor: "pointer" }}
        />
      </div>

      {/* Action Buttons */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => setModelScale((s) => Math.min(s + 0.1, 3))}
            style={{
              flex: 1,
              padding: "8px",
              borderRadius: 6,
              border: "1px solid #ddd",
              background: "#f8f8f8",
              fontSize: "0.8rem",
              cursor: "pointer",
              color: "#333",
            }}
          >
            Zoom In (+)
          </button>
          <button
            onClick={() => setModelScale((s) => Math.max(s - 0.1, 0.1))}
            style={{
              flex: 1,
              padding: "8px",
              borderRadius: 6,
              border: "1px solid #ddd",
              background: "#f8f8f8",
              fontSize: "0.8rem",
              cursor: "pointer",
              color: "#333",
            }}
          >
            Zoom Out (-)
          </button>
        </div>
        <button
          onClick={onResetView}
          style={{
            width: "100%",
            padding: "8px",
            borderRadius: 6,
            border: "1px solid #ddd",
            background: "#f0f0f0",
            fontSize: "0.8rem",
            cursor: "pointer",
            color: "#333",
            fontWeight: 600,
          }}
        >
          Reset View
        </button>
      </div>
    </div>
  );
}
