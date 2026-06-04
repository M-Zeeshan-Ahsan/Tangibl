"use client";

import { useRef, useState, useMemo, useCallback, useEffect } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, Center } from "@react-three/drei";
import ShoeTest, { ShoeTestRef } from "@/components/DesignStudio/ShoeTest";
import { LayerConfig, defaultLayerConfig } from "@/types";
import { MaterialPreset } from "@/constants";
import Header from "@/components/DesignStudio/Header";
import ConfiguratorPanel from "@/components/DesignStudio/ConfiguratorPanel";
import AIPanel from "@/components/DesignStudio/AIPanel"; // Keeping this import if needed for legacy or reference, but we are switching to AIModeView
import AIModeView from "@/components/DesignStudio/AIModeView";
import ModelTransformPanel from "@/components/DesignStudio/ModelTransformPanel";
import PerformanceMonitor from "@/components/DesignStudio/PerformanceMonitor";

export default function Home() {
  const [mode, setMode] = useState<"creative" | "ai">("creative");
  const [showAIModel, setShowAIModel] = useState(false);
  const [layers, setLayers] = useState<Record<string, LayerConfig>>({});

  const [selectedPart, setSelectedPart] = useState<string>("");

  // Model Transform State
  const [modelRotation, setModelRotation] = useState<number>(0);
  const [modelPosition, setModelPosition] = useState<[number, number, number]>([
    0, 0, 0,
  ]);
  const [modelScale, setModelScale] = useState<number>(1);
  const [envMapIntensity, setEnvMapIntensity] = useState<number>(1);

  // Track object URLs to revoke them
  const objectURLsRef = useRef<Record<string, string>>({});

  // Reference to the ShoeTest component for export
  const shoeTestRef = useRef<ShoeTestRef>(null);

  const updateLayer = (part: string, update: Partial<LayerConfig>) => {
    setLayers((prev) => ({
      ...prev,
      [part]: { ...prev[part], ...update },
    }));
  };

  const updateNestedLayer = (
    part: string,
    key: "gradient" | "pattern" | "logo" | "stitch",
    nestedUpdate: any
  ) => {
    setLayers((prev) => ({
      ...prev,
      [part]: {
        ...prev[part],
        [key]: { ...prev[part][key], ...nestedUpdate },
      },
    }));
  };

  const handleFileUpload = (
    part: string,
    type: "pattern" | "logo",
    file: File | null
  ) => {
    const urlKey = `${part}_${type}`;
    const prevUrl = objectURLsRef.current[urlKey];
    if (prevUrl) URL.revokeObjectURL(prevUrl);

    const nextUrl = file ? URL.createObjectURL(file) : null;
    if (nextUrl) objectURLsRef.current[urlKey] = nextUrl;
    else delete objectURLsRef.current[urlKey];

    updateNestedLayer(part, type, { texture: nextUrl });
  };

  const handleTextureSelect = (
    part: string,
    type: "pattern" | "logo",
    path: string
  ) => {
    // Check if we need to cleanup a blob URL
    const currentTexture = layers[part][type].texture;
    if (currentTexture && currentTexture.startsWith("blob:")) {
      URL.revokeObjectURL(currentTexture);
      const urlKey = `${part}_${type}`;
      delete objectURLsRef.current[urlKey];
    }

    updateNestedLayer(part, type, { texture: path });
  };

  const handleMaterialSelect = (preset: MaterialPreset) => {
    let defaultRoughness = 0.5;
    switch (preset.type) {
      case "leather":
        defaultRoughness = 0.5;
        break;
      case "metal":
        defaultRoughness = 0.2;
        break;
      case "knit":
        defaultRoughness = 0.9;
        break;
      case "synthetic":
        defaultRoughness = 0.3;
        break;
    }

    updateLayer(selectedPart, {
      material: preset.type,
      color: preset.color,
      materialRoughness: defaultRoughness,
    });
  };

  const handleModelLoaded = useCallback((parts: string[]) => {
    setLayers((prev) => {
      const newLayers: Record<string, LayerConfig> = {};
      let hasChanges = false;

      // Only include parts that are in the model
      parts.forEach((part) => {
        if (prev[part]) {
          newLayers[part] = prev[part];
        } else {
          newLayers[part] = { ...defaultLayerConfig, color: "#ffffff" };
          hasChanges = true;
        }
      });

      // Check if any parts were removed
      if (!hasChanges) {
        const prevKeys = Object.keys(prev);
        if (prevKeys.length !== parts.length) {
          hasChanges = true;
        } else {
          // checking if all keys match
          const newKeysSet = new Set(parts);
          for (const key of prevKeys) {
            if (!newKeysSet.has(key)) {
              hasChanges = true;
              break;
            }
          }
        }
      }

      return hasChanges ? newLayers : prev;
    });
  }, []);

  // Update selectedPart if it becomes invalid due to model change
  useEffect(() => {
    if (layers && !layers[selectedPart]) {
      const firstKey = Object.keys(layers)[0];
      if (firstKey) {
        setSelectedPart(firstKey);
      }
    }
  }, [layers, selectedPart]);

  const handleSubmitDesign = async () => {
    try {
      // 1. Capture Screenshot
      const screenshotBlob = await shoeTestRef.current?.captureScreenshot();

      // 2. Build Payload
      const layersPayload = Object.entries(layers).map(([key, config]) => {
        // Calculate HSL for the base color
        const colorObj = new THREE.Color(config.color);
        const hsl = { h: 0, s: 0, l: 0 };
        colorObj.getHSL(hsl);

        return {
          layer_id: key,
          layer_name: key,
          material: {
            type: config.material,
            roughness: config.materialRoughness ?? 0.5,
            intensity: config.materialRoughness ?? 0.5,
          },
          color: {
            hex: config.color,
            mode: config.colorMode,
            hue: hsl.h,
            saturation: hsl.s,
            lightness: hsl.l,
            gradient:
              config.colorMode === "gradient"
                ? {
                    colors: config.gradient.colors,
                    rotation: config.gradient.rotation,
                  }
                : null,
          },
          pattern: {
            hasPattern: !!config.pattern.texture,
            textureUrl: config.pattern.texture || null,
            scale: config.pattern.scale ?? 1,
            opacity: config.pattern.opacity ?? 1,
            intensity: config.pattern.opacity ?? 1,
          },
          stitching: {
            // Updated to match requested payload structure
            type: config.stitch?.type || "Double Stitch",
          },
          stitch: {
            // Keeping for backward compatibility if needed, or remove if strictly following new payload
            type: config.stitch?.type || "none",
            color: config.stitch?.color || "#000000",
          },
          logo: {
            url: "https://example.com/logo.png", // Placeholder as requested or from config
            hasLogo: !!config.logo.texture,
            textureUrl: config.logo.texture || null,
          },
          layer_data: {
            type: "layer",
            details: {},
          },
          outsole_midsole: {
            outsole: "rubber",
            midsole: "foam",
          },
          progress: 50,
        };
      });

      const payload = {
        designId: null,
        design_image: "https://example.com/design.png", // Placeholder, will be replaced/handled by backend or file upload
        model_data: {
          meta: "model_meta",
          rotation: modelRotation,
          position: modelPosition,
          scale: modelScale,
        },
        model_progress: 75,
        status: "ACTIVE",
        layers: layersPayload,
      };

      // 3. Create FormData
      const formData = new FormData();
      formData.append("data", JSON.stringify(payload));

      // If we want to send the actual screenshot file:
      if (screenshotBlob) {
        formData.append("design_image_file", screenshotBlob, "design.png");
      }

      // 4. Dispatch Redux Action
      console.log("--- Submitting Design Payload via Redux ---");
      const resultAction = await dispatch(createDesign(formData));

      if (createDesign.fulfilled.match(resultAction)) {
        console.log("Design created:", resultAction.payload);
        alert("Design submitted successfully!");
      } else {
        if (resultAction.payload) {
          console.error("Error submitting design:", resultAction.payload);
          alert(`Failed to submit design: ${resultAction.payload}`);
        } else {
          console.error("Error submitting design:", resultAction.error);
          alert("Failed to submit design. See console for details.");
        }
      }
    } catch (error) {
      console.error("Unexpected error submitting design:", error);
      alert("Unexpected error. See console for details.");
    }
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <Header
        onExportGLB={() => shoeTestRef.current?.exportGLB()}
        onSubmitDesign={handleSubmitDesign}
        currentMode={mode}
        onSwitchMode={(newMode) => {
          setMode(newMode);
          if (newMode === "ai") {
            setShowAIModel(false);
          }
        }}
      />

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {mode === "creative" ? (
          <>
            {/* Left Side: Configurator Panel */}
            <ConfiguratorPanel
              layers={layers}
              selectedPart={selectedPart}
              setSelectedPart={setSelectedPart}
              updateLayer={updateLayer}
              updateNestedLayer={updateNestedLayer}
              handleFileUpload={handleFileUpload}
              handleTextureSelect={handleTextureSelect}
              handleMaterialSelect={handleMaterialSelect}
            />

            {/* Center: 3D View */}
            <div
              style={{
                flex: 1,
                position: "relative",
                background: "#f0f0f0",
                display: "block",
              }}
            >
              <Canvas
                shadows
                camera={{ position: [0, 0, 2.5], fov: 45 }}
                gl={{ preserveDrawingBuffer: true }}
              >
                <color attach="background" args={["#f0f0f0"]} />
                <ambientLight intensity={0.5} />
                <spotLight
                  position={[10, 10, 10]}
                  angle={0.15}
                  penumbra={1}
                  intensity={1}
                  castShadow
                />
                <Environment preset="city" />

                <Center>
                  <ShoeTest
                    ref={shoeTestRef}
                    layers={layers}
                    modelRotation={modelRotation}
                    modelPosition={modelPosition}
                    modelScale={modelScale}
                    envMapIntensity={envMapIntensity}
                    onModelLoaded={handleModelLoaded}
                  />
                </Center>

                <OrbitControls makeDefault enablePan={true} enableZoom={true} />
                <PerformanceMonitor />
              </Canvas>
            </div>

            {/* Right Side: Model Transform Panel */}
            <ModelTransformPanel
              modelRotation={modelRotation}
              setModelRotation={setModelRotation}
              modelPosition={modelPosition}
              setModelPosition={setModelPosition}
              modelScale={modelScale}
              setModelScale={setModelScale}
              envMapIntensity={envMapIntensity}
              setEnvMapIntensity={setEnvMapIntensity}
              onResetView={() => {
                setModelRotation(0);
                setModelPosition([0, 0, 0]);
                setModelScale(1);
                setEnvMapIntensity(1);
              }}
            />
          </>
        ) : (
          <AIModeView
            parts={Object.keys(layers)}
            onApplyDesign={updateLayer}
            onShowModel={() => setShowAIModel(true)}
            showModel={showAIModel}
          >
            {showAIModel ? (
              <Canvas
                shadows
                camera={{ position: [0, 0, 2.5], fov: 45 }}
                gl={{ preserveDrawingBuffer: true }}
              >
                <color attach="background" args={["#f0f0f0"]} />
                <ambientLight intensity={0.5} />
                <spotLight
                  position={[10, 10, 10]}
                  angle={0.15}
                  penumbra={1}
                  intensity={1}
                  castShadow
                />
                <Environment preset="city" />

                <Center>
                  <ShoeTest
                    ref={shoeTestRef}
                    layers={layers}
                    modelRotation={modelRotation}
                    modelPosition={modelPosition}
                    modelScale={modelScale}
                    envMapIntensity={envMapIntensity}
                    onModelLoaded={handleModelLoaded}
                  />
                </Center>

                <OrbitControls makeDefault enablePan={true} enableZoom={true} />
                <PerformanceMonitor />
              </Canvas>
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#888",
                  fontSize: "1.2rem",
                }}
              >
                Model hidden. Generate a design to view.
              </div>
            )}
          </AIModeView>
        )}
      </div>
    </div>
  );
}
