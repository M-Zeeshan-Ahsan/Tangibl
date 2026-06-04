import React, { useMemo, Suspense, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  Stage,
  OrbitControls,
  useTexture,
  useGLTF,
  Center,
  Decal,
} from "@react-three/drei";
import * as THREE from "three";
import { LayerConfig, StitchType } from "@/types";

// --- Helper Functions (Duplicated from ShoeTest.tsx to ensure consistency) ---

const createStitchTexture = (type: StitchType): THREE.CanvasTexture | null => {
  if (type === "none") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Center Y = 64
  const cy = 64;

  switch (type) {
    case "straight":
      ctx.setLineDash([16, 16]);
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(128, cy);
      ctx.stroke();
      break;
    case "zigzag":
      ctx.beginPath();
      ctx.moveTo(0, cy);
      for (let i = 0; i <= 128; i += 16) {
        ctx.lineTo(i, cy + (i % 32 === 0 ? -12 : 12));
      }
      ctx.stroke();
      break;
    case "double":
      ctx.setLineDash([16, 16]);
      ctx.beginPath();
      ctx.moveTo(0, cy - 10);
      ctx.lineTo(128, cy - 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, cy + 10);
      ctx.lineTo(128, cy + 10);
      ctx.stroke();
      break;
    case "decorative":
      ctx.lineWidth = 3;
      for (let i = 0; i < 128; i += 24) {
        // Cross
        ctx.beginPath();
        ctx.moveTo(i + 8, cy - 12);
        ctx.lineTo(i + 20, cy + 12);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i + 20, cy - 12);
        ctx.lineTo(i + 8, cy + 12);
        ctx.stroke();
      }
      break;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 5);
  return texture;
};

// --- Preview Components ---

interface PreviewMeshProps {
  geometry: THREE.BufferGeometry;
  config: LayerConfig;
}

function PreviewMesh({ geometry, config }: PreviewMeshProps) {
  // Texture Loading
  const fallback =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=";
  const patternTexture = useTexture(config.pattern.texture || fallback);
  const logoTexture = useTexture(config.logo.texture || fallback);

  // Gradient Texture
  const gradientTexture = useMemo(() => {
    if (config.mode !== "color" || config.colorMode !== "gradient") return null;

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const { colors, rotation } = config.gradient;
    const width = canvas.width;
    const height = canvas.height;

    // Convert degrees to radians
    const angleRad = (rotation * Math.PI) / 180;
    const diagonal = Math.sqrt(width * width + height * height);

    const cx = width / 2;
    const cy = height / 2;

    const x1 = cx - (Math.cos(angleRad) * diagonal) / 2;
    const y1 = cy - (Math.sin(angleRad) * diagonal) / 2;
    const x2 = cx + (Math.cos(angleRad) * diagonal) / 2;
    const y2 = cy + (Math.sin(angleRad) * diagonal) / 2;

    const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(1, colors[1]);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [config.mode, config.colorMode, config.gradient]);

  // Stitch Texture
  const stitchTexture = useMemo(() => {
    const type = config.stitch?.type ?? "none";
    return createStitchTexture(type);
  }, [config.stitch?.type]);

  // Configure Textures
  useMemo(() => {
    if (config.pattern.texture) {
      patternTexture.wrapS = patternTexture.wrapT = THREE.RepeatWrapping;
      patternTexture.repeat.set(config.pattern.scale, config.pattern.scale);
      patternTexture.colorSpace = THREE.SRGBColorSpace;
      patternTexture.anisotropy = 16;
    }
    if (config.logo.texture) {
      logoTexture.colorSpace = THREE.SRGBColorSpace;
      logoTexture.anisotropy = 16;
    }
    if (stitchTexture) {
      stitchTexture.colorSpace = THREE.SRGBColorSpace;
      stitchTexture.anisotropy = 16;
    }
  }, [patternTexture, logoTexture, stitchTexture, config.pattern, config.logo]);

  // Determine Material Properties
  const materialProps = useMemo(() => {
    const props: any = {
      color: new THREE.Color(config.color),
      roughness: 0.5,
      metalness: 0,
      map: null,
    };

    switch (config.mode) {
      case "color":
        if (config.colorMode === "gradient" && gradientTexture) {
          props.color = new THREE.Color("#ffffff");
          props.map = gradientTexture;
        } else if (config.colorMode === "texture") {
          // Allow tinting
          if (config.pattern.texture) {
            props.map = patternTexture;
          }
        }
        break;

      case "pattern":
        // Allow tinting
        if (config.pattern.texture) {
          props.map = patternTexture;
          props.transparent = true;
          props.opacity = config.pattern.opacity ?? 1;
        }
        break;

      case "logo":
        // Allow tinting
        break;

      case "material":
        switch (config.material) {
          case "leather":
            props.roughness = config.materialRoughness ?? 0.5;
            props.metalness = 0;
            break;
          case "metal":
            props.roughness = config.materialRoughness ?? 0.2;
            props.metalness = 1.0;
            break;
          case "knit":
            props.roughness = config.materialRoughness ?? 0.9;
            props.metalness = 0;
            break;
          case "synthetic":
            props.roughness = config.materialRoughness ?? 0.3;
            props.metalness = 0.1;
            break;
        }
        break;
    }
    return props;
  }, [config, patternTexture, gradientTexture]);

  const materialKey = `${config.mode}-${config.colorMode}-${config.material}-${
    config.pattern.texture ? "p_tex" : "no_p"
  }-${config.colorMode === "gradient" ? "grad" : "solid"}`;

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial key={materialKey} {...materialProps} />

      {/* Stitch Overlay */}
      {stitchTexture && (
        <mesh geometry={geometry}>
          <meshStandardMaterial
            color={config.stitch?.color ?? "#000000"}
            map={stitchTexture}
            transparent
            opacity={0.9}
            polygonOffset
            polygonOffsetFactor={-1}
            roughness={1}
            metalness={0}
          />
        </mesh>
      )}

      {/* Logo Decal */}
      {config.mode === "logo" && config.logo.texture && (
        <Decal
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
          scale={1.5}
          map={logoTexture}
        />
      )}
    </mesh>
  );
}

function Scene({
  config,
  selectedPart,
}: {
  config: LayerConfig;
  selectedPart?: string;
}) {
  const { nodes } = useGLTF("/shoe.glb") as any;

  // Identify the node to render
  const targetNode = selectedPart ? nodes[selectedPart] : null;

  // If no valid part is found, fallback to a sphere (or return null)
  if (!targetNode || !targetNode.geometry) {
    return (
      <Center>
        <mesh>
          <sphereGeometry args={[1, 64, 64]} />
          <meshStandardMaterial color={config.color} />
        </mesh>
      </Center>
    );
  }

  return (
    <Center>
      <PreviewMesh geometry={targetNode.geometry} config={config} />
    </Center>
  );
}

interface MaterialPreviewProps {
  config: LayerConfig;
  selectedPart?: string;
}

export default function MaterialPreview({
  config,
  selectedPart,
}: MaterialPreviewProps) {
  return (
    <div
      style={{
        width: "100%",
        height: 180,
        borderRadius: 8,
        overflow: "hidden",
        marginBottom: 16,
        background: "#f5f5f5",
        border: "1px solid #eee",
        position: "relative",
      }}
    >
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0, 3], fov: 45 }}>
        <Suspense fallback={null}>
          <Stage
            intensity={0.6}
            environment="city"
            adjustCamera={false} // We handle camera via OrbitControls and manual setup
            shadows={false}
          >
            <Scene config={config} selectedPart={selectedPart} />
          </Stage>
        </Suspense>
        <OrbitControls enableZoom={true} autoRotate autoRotateSpeed={2} />
      </Canvas>
      <div
        style={{
          position: "absolute",
          bottom: 8,
          right: 8,
          background: "rgba(0,0,0,0.5)",
          color: "white",
          padding: "2px 6px",
          borderRadius: 4,
          fontSize: "0.6rem",
          pointerEvents: "none",
        }}
      >
        Part Preview
      </div>
    </div>
  );
}
