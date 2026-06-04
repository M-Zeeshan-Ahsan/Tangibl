import React, { useState, useMemo, useEffect } from "react";
import * as THREE from "three";
import { HexColorPicker } from "react-colorful";
import { LayerConfig, Mode, MaterialType, StitchType } from "@/types";
import {
  MATERIAL_LIBRARY,
  PATTERN_LIBRARY,
  LOGO_LIBRARY,
  MaterialPreset,
} from "@/constants";
import Popover from "./Popover";
import MaterialPreview from "./MaterialPreview";

interface ConfiguratorPanelProps {
  layers: Record<string, LayerConfig>;
  selectedPart: string;
  setSelectedPart: (part: string) => void;
  updateLayer: (part: string, update: Partial<LayerConfig>) => void;
  updateNestedLayer: (
    part: string,
    key: "gradient" | "pattern" | "logo" | "stitch",
    nestedUpdate: any
  ) => void;
  handleFileUpload: (
    part: string,
    type: "pattern" | "logo",
    file: File | null
  ) => void;
  handleTextureSelect: (
    part: string,
    type: "pattern" | "logo",
    path: string
  ) => void;
  handleMaterialSelect: (preset: MaterialPreset) => void;
}

export default function ConfiguratorPanel({
  layers,
  selectedPart,
  setSelectedPart,
  updateLayer,
  updateNestedLayer,
  handleFileUpload,
  handleTextureSelect,
  handleMaterialSelect,
}: ConfiguratorPanelProps) {
  // UI State
  const [activeMaterialTab, setActiveMaterialTab] = useState<
    "all" | MaterialType
  >("all");
  const [activeColorTextureTab, setActiveColorTextureTab] = useState<
    "all" | "leather" | "mesh"
  >("all");
  const [activePatternTab, setActivePatternTab] = useState<
    "all" | "leather" | "mesh"
  >("all");
  const [activeGradientStop, setActiveGradientStop] = useState<0 | 1>(0);

  const currentLayer = layers[selectedPart];

  // Helper to get HSL from the active gradient color
  const activeGradientColor =
    currentLayer?.gradient?.colors?.[activeGradientStop] || "#000000";
  const activeHSL = useMemo(() => {
    const color = new THREE.Color(activeGradientColor);
    const hsl = { h: 0, s: 0, l: 0 };
    color.getHSL(hsl);
    return hsl;
  }, [activeGradientColor]);

  if (!currentLayer) {
    return (
      <div
        style={{
          width: 340,
          height: "100%",
          background: "#ffffff",
          borderRight: "1px solid #eee",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
          fontFamily: "system-ui, sans-serif",
          color: "#888",
        }}
      >
        Loading parts...
      </div>
    );
  }

  const updateGradientHSL = (h: number, s: number, l: number) => {
    const color = new THREE.Color().setHSL(h, s, l);
    const hex = "#" + color.getHexString();

    const newColors = [...currentLayer.gradient.colors] as [string, string];
    newColors[activeGradientStop] = hex;
    updateNestedLayer(selectedPart, "gradient", { colors: newColors });
  };

  const filteredMaterials = MATERIAL_LIBRARY.filter(
    (m) => activeMaterialTab === "all" || m.type === activeMaterialTab
  );

  const renderColorControls = () => (
    <div style={{ width: 300 }}>
      <MaterialPreview config={currentLayer} selectedPart={selectedPart} />
      {/* Color Sub-Tabs */}
      <div
        style={{
          display: "flex",
          gap: 4,
          marginBottom: 16,
          background: "#f9f9f9",
          padding: 4,
          borderRadius: 8,
        }}
      >
        {(["solid", "gradient", "texture"] as const).map((subMode) => (
          <button
            key={subMode}
            onClick={() => updateLayer(selectedPart, { colorMode: subMode })}
            style={{
              flex: 1,
              padding: "6px 0",
              borderRadius: 6,
              border: "none",
              background:
                currentLayer.colorMode === subMode ? "#fff" : "transparent",
              color: currentLayer.colorMode === subMode ? "#000" : "#666",
              boxShadow:
                currentLayer.colorMode === subMode
                  ? "0 1px 2px rgba(0,0,0,0.1)"
                  : "none",
              cursor: "pointer",
              fontSize: "0.75rem",
              fontWeight: 600,
              textTransform: "capitalize",
            }}
          >
            {subMode}
          </button>
        ))}
      </div>

      {currentLayer.colorMode === "solid" && (
        <div>
          <label
            style={{
              display: "block",
              fontSize: "0.85rem",
              marginBottom: 8,
              fontWeight: 600,
            }}
          >
            Base Color
          </label>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <HexColorPicker
              color={currentLayer.color}
              onChange={(color) => updateLayer(selectedPart, { color })}
              style={{ width: "100%" }}
            />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "#f5f5f5",
                padding: "8px",
                borderRadius: 4,
                border: "1px solid #ddd",
              }}
            >
              <div
                style={{
                  width: 20,
                  height: 20,
                  background: currentLayer.color,
                  borderRadius: "50%",
                  border: "1px solid #ccc",
                }}
              />
              <input
                type="text"
                value={currentLayer.color}
                onChange={(e) =>
                  updateLayer(selectedPart, { color: e.target.value })
                }
                style={{
                  fontFamily: "monospace",
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  width: "100%",
                  fontSize: "0.9rem",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {currentLayer.colorMode === "gradient" && (
        <div>
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                fontSize: "0.85rem",
                fontWeight: 600,
                display: "block",
                marginBottom: 8,
              }}
            >
              Gradient Stops
            </label>
            <div style={{ display: "flex", gap: 12 }}>
              {currentLayer.gradient.colors.map((c, i) => (
                <div
                  key={i}
                  onClick={() => setActiveGradientStop(i as 0 | 1)}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    background: c,
                    border:
                      activeGradientStop === i
                        ? "3px solid #0070f3"
                        : "1px solid #ddd",
                    cursor: "pointer",
                  }}
                />
              ))}
            </div>
            <div style={{ marginTop: 12 }}>
              <label
                style={{
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  display: "block",
                  marginBottom: 8,
                }}
              >
                Selected Stop Color
              </label>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <HexColorPicker
                  color={currentLayer.gradient.colors[activeGradientStop]}
                  onChange={(color) => {
                    const newColors = [...currentLayer.gradient.colors] as [
                      string,
                      string
                    ];
                    newColors[activeGradientStop] = color;
                    updateNestedLayer(selectedPart, "gradient", {
                      colors: newColors,
                    });
                  }}
                  style={{ width: "100%" }}
                />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: "#f5f5f5",
                    padding: "8px",
                    borderRadius: 4,
                    border: "1px solid #ddd",
                  }}
                >
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      background:
                        currentLayer.gradient.colors[activeGradientStop],
                      borderRadius: "50%",
                      border: "1px solid #ccc",
                    }}
                  />
                  <input
                    type="text"
                    value={currentLayer.gradient.colors[activeGradientStop]}
                    onChange={(e) => {
                      const newColors = [...currentLayer.gradient.colors] as [
                        string,
                        string
                      ];
                      newColors[activeGradientStop] = e.target.value;
                      updateNestedLayer(selectedPart, "gradient", {
                        colors: newColors,
                      });
                    }}
                    style={{
                      fontFamily: "monospace",
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      width: "100%",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                fontSize: "0.85rem",
                marginBottom: 4,
                display: "block",
              }}
            >
              Hue ({Math.round(activeHSL.h * 360)}°)
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={activeHSL.h}
              onChange={(e) =>
                updateGradientHSL(
                  parseFloat(e.target.value),
                  activeHSL.s,
                  activeHSL.l
                )
              }
              style={{ width: "100%", cursor: "pointer" }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                fontSize: "0.85rem",
                marginBottom: 4,
                display: "block",
              }}
            >
              Saturation ({Math.round(activeHSL.s * 100)}%)
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={activeHSL.s}
              onChange={(e) =>
                updateGradientHSL(
                  activeHSL.h,
                  parseFloat(e.target.value),
                  activeHSL.l
                )
              }
              style={{ width: "100%", cursor: "pointer" }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                fontSize: "0.85rem",
                marginBottom: 4,
                display: "block",
              }}
            >
              Lightness ({Math.round(activeHSL.l * 100)}%)
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={activeHSL.l}
              onChange={(e) =>
                updateGradientHSL(
                  activeHSL.h,
                  activeHSL.s,
                  parseFloat(e.target.value)
                )
              }
              style={{ width: "100%", cursor: "pointer" }}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                fontSize: "0.85rem",
                fontWeight: 600,
                display: "block",
                marginBottom: 8,
              }}
            >
              Rotation ({currentLayer.gradient.rotation}°)
            </label>
            <input
              type="range"
              min="0"
              max="360"
              value={currentLayer.gradient.rotation}
              onChange={(e) =>
                updateNestedLayer(selectedPart, "gradient", {
                  rotation: parseInt(e.target.value),
                })
              }
              style={{ width: "100%", cursor: "pointer" }}
            />
          </div>
        </div>
      )}

      {currentLayer.colorMode === "texture" && (
        <div>
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: "block",
                fontSize: "0.85rem",
                marginBottom: 8,
                fontWeight: 600,
              }}
            >
              Tint Color
            </label>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <HexColorPicker
                color={currentLayer.color}
                onChange={(color) => updateLayer(selectedPart, { color })}
                style={{ width: "100%" }}
              />
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: "#f5f5f5",
                  padding: "8px",
                  borderRadius: 4,
                  border: "1px solid #ddd",
                }}
              >
                <div
                  style={{
                    width: 20,
                    height: 20,
                    background: currentLayer.color,
                    borderRadius: "50%",
                    border: "1px solid #ccc",
                  }}
                />
                <input
                  type="text"
                  value={currentLayer.color}
                  onChange={(e) =>
                    updateLayer(selectedPart, { color: e.target.value })
                  }
                  style={{
                    fontFamily: "monospace",
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    width: "100%",
                    fontSize: "0.9rem",
                  }}
                />
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              gap: 8,
              marginBottom: 12,
              borderBottom: "1px solid #eee",
              paddingBottom: 8,
            }}
          >
            {(["all", "leather", "mesh"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveColorTextureTab(cat)}
                style={{
                  background: "none",
                  border: "none",
                  color: activeColorTextureTab === cat ? "#000" : "#888",
                  fontWeight: activeColorTextureTab === cat ? 700 : 400,
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  textTransform: "capitalize",
                }}
              >
                {cat}
              </button>
            ))}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 8,
            }}
          >
            {PATTERN_LIBRARY.filter(
              (p) =>
                activeColorTextureTab === "all" ||
                p.category === activeColorTextureTab
            ).map((pat) => (
              <button
                key={pat.name}
                onClick={() =>
                  handleTextureSelect(selectedPart, "pattern", pat.path)
                }
                style={{
                  aspectRatio: "1",
                  border: "none",
                  borderRadius: 8,
                  backgroundImage: `url(${pat.path})`,
                  backgroundSize: "cover",
                  cursor: "pointer",
                  boxShadow:
                    currentLayer.pattern.texture === pat.path
                      ? "0 0 0 2px #000"
                      : "none",
                }}
                title={pat.name}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderMaterialControls = () => (
    <div style={{ width: 300 }}>
      <MaterialPreview config={currentLayer} selectedPart={selectedPart} />
      <div
        style={{
          display: "flex",
          gap: 8,
          marginBottom: 12,
          borderBottom: "1px solid #eee",
          paddingBottom: 8,
        }}
      >
        {(["all", "leather", "metal", "knit", "synthetic"] as const).map(
          (cat) => (
            <button
              key={cat}
              onClick={() => setActiveMaterialTab(cat as any)}
              style={{
                background: "none",
                border: "none",
                color: activeMaterialTab === cat ? "#000" : "#888",
                fontWeight: activeMaterialTab === cat ? 700 : 400,
                cursor: "pointer",
                fontSize: "0.85rem",
                textTransform: "capitalize",
              }}
            >
              {cat}
            </button>
          )
        )}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 8,
        }}
      >
        {filteredMaterials.map((m) => (
          <button
            key={m.id}
            onClick={() => handleMaterialSelect(m)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: 8,
              borderRadius: 8,
              border: "1px solid #eee",
              background:
                currentLayer.material === m.type &&
                currentLayer.color === m.color
                  ? "#f0f0f0"
                  : "#fff",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: m.color,
                border: "1px solid rgba(0,0,0,0.1)",
              }}
            />
            <span style={{ fontSize: "0.8rem", fontWeight: 500 }}>
              {m.name}
            </span>
          </button>
        ))}
      </div>

      <div style={{ marginTop: 20, marginBottom: 12 }}>
        <label
          style={{
            display: "block",
            fontSize: "0.85rem",
            marginBottom: 8,
            fontWeight: 600,
          }}
        >
          Material Tint
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <HexColorPicker
            color={currentLayer.color}
            onChange={(color) => updateLayer(selectedPart, { color })}
            style={{ width: "100%" }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "#f5f5f5",
              padding: "8px",
              borderRadius: 4,
              border: "1px solid #ddd",
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                background: currentLayer.color,
                borderRadius: "50%",
                border: "1px solid #ccc",
              }}
            />
            <input
              type="text"
              value={currentLayer.color}
              onChange={(e) =>
                updateLayer(selectedPart, { color: e.target.value })
              }
              style={{
                fontFamily: "monospace",
                background: "transparent",
                border: "none",
                outline: "none",
                width: "100%",
                fontSize: "0.9rem",
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        <label
          style={{
            fontSize: "0.85rem",
            fontWeight: 600,
            display: "block",
            marginBottom: 8,
          }}
        >
          Material Intensity (
          {(currentLayer.materialRoughness ?? 0.5).toFixed(2)})
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={currentLayer.materialRoughness ?? 0.5}
          onChange={(e) =>
            updateLayer(selectedPart, {
              materialRoughness: parseFloat(e.target.value),
            })
          }
          style={{ width: "100%", cursor: "pointer" }}
        />
      </div>
    </div>
  );

  const renderPatternControls = () => (
    <div style={{ width: 300 }}>
      <div
        style={{
          marginBottom: 16,
          padding: 12,
          background: "#f9f9f9",
          borderRadius: 8,
          border: "1px dashed #ccc",
          textAlign: "center",
        }}
      >
        <input
          type="file"
          accept="image/*"
          id="pattern-upload"
          style={{ display: "none" }}
          onChange={(e) =>
            handleFileUpload(
              selectedPart,
              "pattern",
              e.target.files ? e.target.files[0] : null
            )
          }
        />
        <label
          htmlFor="pattern-upload"
          style={{
            cursor: "pointer",
            fontSize: "0.85rem",
            color: "#0070f3",
            fontWeight: 600,
          }}
        >
          Upload Custom Pattern
        </label>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label
          style={{
            display: "block",
            fontSize: "0.85rem",
            marginBottom: 8,
            fontWeight: 600,
          }}
        >
          Pattern Tint
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <HexColorPicker
            color={currentLayer.color}
            onChange={(color) => updateLayer(selectedPart, { color })}
            style={{ width: "100%" }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "#f5f5f5",
              padding: "8px",
              borderRadius: 4,
              border: "1px solid #ddd",
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                background: currentLayer.color,
                borderRadius: "50%",
                border: "1px solid #ccc",
              }}
            />
            <input
              type="text"
              value={currentLayer.color}
              onChange={(e) =>
                updateLayer(selectedPart, { color: e.target.value })
              }
              style={{
                fontFamily: "monospace",
                background: "transparent",
                border: "none",
                outline: "none",
                width: "100%",
                fontSize: "0.9rem",
              }}
            />
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 8,
          marginBottom: 12,
          borderBottom: "1px solid #eee",
          paddingBottom: 8,
        }}
      >
        {(["all", "leather", "mesh"] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setActivePatternTab(cat)}
            style={{
              background: "none",
              border: "none",
              color: activePatternTab === cat ? "#000" : "#888",
              fontWeight: activePatternTab === cat ? 700 : 400,
              cursor: "pointer",
              fontSize: "0.85rem",
              textTransform: "capitalize",
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 8,
        }}
      >
        {PATTERN_LIBRARY.filter(
          (p) => activePatternTab === "all" || p.category === activePatternTab
        ).map((pat) => (
          <button
            key={pat.name}
            onClick={() =>
              handleTextureSelect(selectedPart, "pattern", pat.path)
            }
            style={{
              aspectRatio: "1",
              border: "none",
              borderRadius: 8,
              backgroundImage: `url(${pat.path})`,
              backgroundSize: "cover",
              cursor: "pointer",
              boxShadow:
                currentLayer.pattern.texture === pat.path
                  ? "0 0 0 2px #000"
                  : "none",
            }}
            title={pat.name}
          />
        ))}
      </div>

      <div style={{ marginTop: 20 }}>
        <label
          style={{
            fontSize: "0.85rem",
            fontWeight: 600,
            display: "block",
            marginBottom: 8,
          }}
        >
          Pattern Scale ({currentLayer.pattern.scale}x)
        </label>
        <input
          type="range"
          min="0.1"
          max="5"
          step="0.1"
          value={currentLayer.pattern.scale}
          onChange={(e) =>
            updateNestedLayer(selectedPart, "pattern", {
              scale: parseFloat(e.target.value),
            })
          }
          style={{ width: "100%", cursor: "pointer" }}
        />
      </div>
    </div>
  );

  const renderLogoControls = () => (
    <div style={{ width: 300 }}>
      <MaterialPreview config={currentLayer} selectedPart={selectedPart} />

      {/* Predefined Logos */}
      <div style={{ marginBottom: 16 }}>
        <h4
          style={{
            fontSize: "0.85rem",
            fontWeight: 600,
            marginBottom: 8,
            color: "#666",
          }}
        >
          Select Logo
        </h4>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 8,
          }}
        >
          {LOGO_LIBRARY.map((logo) => (
            <button
              key={logo.name}
              onClick={() =>
                handleTextureSelect(selectedPart, "logo", logo.path)
              }
              style={{
                aspectRatio: "1",
                border: "1px solid #eee",
                borderRadius: 8,
                padding: 4,
                cursor: "pointer",
                background:
                  currentLayer.logo.texture === logo.path ? "#f0f0f0" : "#fff",
                boxShadow:
                  currentLayer.logo.texture === logo.path
                    ? "0 0 0 2px #000"
                    : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title={logo.name}
            >
              <img
                src={logo.path}
                alt={logo.name}
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                }}
              />
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          marginBottom: 16,
          padding: 12,
          background: "#f9f9f9",
          borderRadius: 8,
          border: "1px dashed #ccc",
          textAlign: "center",
        }}
      >
        <input
          type="file"
          accept="image/*"
          id="logo-upload"
          style={{ display: "none" }}
          onChange={(e) =>
            handleFileUpload(
              selectedPart,
              "logo",
              e.target.files ? e.target.files[0] : null
            )
          }
        />
        <label
          htmlFor="logo-upload"
          style={{
            cursor: "pointer",
            fontSize: "0.85rem",
            color: "#0070f3",
            fontWeight: 600,
          }}
        >
          Upload Custom Logo
        </label>
      </div>
      {currentLayer.logo.texture && (
        <div style={{ textAlign: "center" }}>
          <img
            src={currentLayer.logo.texture}
            alt="Logo Preview"
            style={{
              maxWidth: "100%",
              maxHeight: 100,
              marginBottom: 12,
            }}
          />
          <button
            onClick={() =>
              updateNestedLayer(selectedPart, "logo", { texture: null })
            }
            style={{
              fontSize: "0.8rem",
              color: "red",
              background: "none",
              border: "none",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Remove Logo
          </button>
        </div>
      )}
    </div>
  );

  const renderStitchControls = () => (
    <div style={{ width: 300 }}>
      <MaterialPreview config={currentLayer} selectedPart={selectedPart} />
      <div style={{ marginBottom: 16 }}>
        <label
          style={{
            fontSize: "0.85rem",
            fontWeight: 600,
            display: "block",
            marginBottom: 8,
          }}
        >
          Stitch Type
        </label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {(
            ["none", "straight", "zigzag", "double", "decorative"] as const
          ).map((type) => (
            <button
              key={type}
              onClick={() =>
                updateNestedLayer(selectedPart, "stitch", { type })
              }
              style={{
                padding: "6px 12px",
                borderRadius: 20,
                border: "1px solid",
                borderColor:
                  currentLayer.stitch?.type === type ? "#000" : "#eee",
                background:
                  currentLayer.stitch?.type === type ? "#000" : "#fff",
                color: currentLayer.stitch?.type === type ? "#fff" : "#333",
                cursor: "pointer",
                fontSize: "0.8rem",
                textTransform: "capitalize",
              }}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          style={{
            fontSize: "0.85rem",
            fontWeight: 600,
            display: "block",
            marginBottom: 8,
          }}
        >
          Stitch Color
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <HexColorPicker
            color={currentLayer.stitch?.color || "#000000"}
            onChange={(color) =>
              updateNestedLayer(selectedPart, "stitch", { color })
            }
            style={{ width: "100%" }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "#f5f5f5",
              padding: "8px",
              borderRadius: 4,
              border: "1px solid #ddd",
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                background: currentLayer.stitch?.color || "#000000",
                borderRadius: "50%",
                border: "1px solid #ccc",
              }}
            />
            <input
              type="text"
              value={currentLayer.stitch?.color || "#000000"}
              onChange={(e) =>
                updateNestedLayer(selectedPart, "stitch", {
                  color: e.target.value,
                })
              }
              style={{
                fontFamily: "monospace",
                background: "transparent",
                border: "none",
                outline: "none",
                width: "100%",
                fontSize: "0.9rem",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = (mode: string) => {
    switch (mode) {
      case "color":
        return renderColorControls();
      case "material":
        return renderMaterialControls();
      case "pattern":
        return renderPatternControls();
      case "logo":
        return renderLogoControls();
      case "stitch":
        return renderStitchControls();
      default:
        return null;
    }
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
        overflowY: "auto",
        padding: 20,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Part Selection */}
      <div style={{ marginBottom: 24 }}>
        <h3
          style={{
            fontSize: "0.9rem",
            fontWeight: 700,
            textTransform: "uppercase",
            marginBottom: 12,
            color: "#888",
          }}
        >
          Select Part
        </h3>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          {Object.keys(layers).map((key) => (
            <button
              key={key}
              onClick={() => setSelectedPart(key)}
              style={{
                padding: "8px 14px",
                borderRadius: 20,
                border: "1px solid",
                borderColor: selectedPart === key ? "#000" : "#eee",
                background: selectedPart === key ? "#000" : "#fff",
                color: selectedPart === key ? "#fff" : "#333",
                cursor: "pointer",
                fontSize: "0.85rem",
                transition: "all 0.2s",
                fontWeight: 500,
              }}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      <div style={{ borderTop: "1px solid #eee", paddingTop: 20 }}>
        <div style={{ marginBottom: 20 }}>
          <span
            style={{
              fontSize: "0.8rem",
              color: "#888",
              textTransform: "uppercase",
              letterSpacing: 1,
              display: "block",
              marginBottom: 4,
            }}
          >
            Editing
          </span>
          <h2 style={{ margin: 0, fontSize: "1.75rem", fontWeight: 800 }}>
            {selectedPart}
          </h2>
        </div>

        {/* Mode Popover Triggers */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {(["material", "color", "pattern", "logo", "stitch"] as const).map(
            (tab) => (
              <Popover
                key={tab}
                placement="right-start"
                renderTrigger={(triggerProps) => (
                  <button
                    {...triggerProps}
                    onClick={(e) => {
                      if (triggerProps.onClick) triggerProps.onClick(e);
                      updateLayer(selectedPart, { mode: tab as Mode });
                    }}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      borderRadius: 8,
                      border: "1px solid",
                      borderColor: currentLayer.mode === tab ? "#000" : "#eee",
                      background:
                        currentLayer.mode === tab ? "#f9f9f9" : "#fff",
                      color: "#000",
                      textAlign: "left",
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      fontWeight: 600,
                      textTransform: "capitalize",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      transition: "all 0.2s",
                    }}
                  >
                    <span>{tab}</span>
                    <span style={{ fontSize: "1.2rem", lineHeight: 1 }}>›</span>
                  </button>
                )}
                content={<div key={selectedPart}>{renderContent(tab)}</div>}
              />
            )
          )}
        </div>
      </div>
    </div>
  );
}
