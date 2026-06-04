"use client";

import {
  useEffect,
  useMemo,
  forwardRef,
  useImperativeHandle,
  useRef,
} from "react";
import { useThree } from "@react-three/fiber";
import { useGLTF, Center, useTexture, Decal } from "@react-three/drei";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { LayerConfig, StitchType, defaultLayerConfig } from "@/types";

// Helper to generate stitch texture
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
  // Default repeat - will be adjusted per mesh potentially, but fixed for now
  texture.repeat.set(5, 5);
  return texture;
};

interface ShoeTestProps {
  layers: Record<string, LayerConfig>;
  modelRotation: number;
  modelPosition: [number, number, number];
  modelScale: number;
  envMapIntensity: number;
  onModelLoaded?: (parts: string[]) => void;
}

// Helper component for individual shoe parts to manage textures/materials
function ShoePart({
  name,
  geometry,
  position,
  rotation,
  scale,
  config,
  envMapIntensity,
}: {
  name: string;
  geometry: THREE.BufferGeometry;
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: THREE.Vector3;
  config: LayerConfig;
  envMapIntensity: number;
}) {
  // Load textures if they exist.
  // We use key-based loading to avoid hook rule violations or stale textures.
  // Actually, standard useTexture with a key is tricky if the url is null.
  // We can just use a helper that returns null if url is null.

  // Pattern Texture
  const fallback =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=";
  const patternTexture = useTexture(config.pattern.texture || fallback);
  // Logo Texture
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

    // Convert degrees to radians and adjust coordinate system
    // 0 deg = left to right
    const angleRad = (rotation * Math.PI) / 180;

    // Calculate start and end points for the gradient line
    // Center is (width/2, height/2)
    // We want a line of length 'diagonal' to ensure full coverage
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
    // texture.wrapS = THREE.RepeatWrapping; // Usually gradients clamp, but wrap is fine
    // texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }, [config.mode, config.colorMode, config.gradient]);

  // Stitch Texture
  const stitchTexture = useMemo(() => {
    const type = config.stitch?.type ?? "none";
    return createStitchTexture(type);
  }, [config.stitch?.type]);

  // Configure textures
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
    // Stitch texture settings
    if (stitchTexture) {
      stitchTexture.colorSpace = THREE.SRGBColorSpace;
      stitchTexture.anisotropy = 16;
      // We could also scale stitch based on pattern scale if desired, but let's keep it fixed or add a new slider later
    }
  }, [
    patternTexture,
    logoTexture,
    stitchTexture,
    config.pattern.texture,
    config.pattern.scale,
    config.logo.texture,
  ]);

  // Determine material properties based on mode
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
          // Allow tinting on texture
          if (config.pattern.texture) {
            props.map = patternTexture;
          }
        }
        break;

      case "pattern":
        // Allow tinting on pattern
        if (config.pattern.texture) {
          props.map = patternTexture;
          props.transparent = true;
          props.opacity = config.pattern.opacity ?? 1;
        }
        break;

      case "logo":
        // Allow tinting base mesh for logo mode
        break;

      case "material":
        // Leather: medium roughness
        // Rubber: high roughness, low metalness
        // Fabric: high roughness, soft look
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
  }, [config, patternTexture]);

  // Unique key to force material recreation when major properties change
  // This ensures shaders are recompiled correctly (e.g. adding/removing maps)
  const materialKey = `${config.mode}-${config.colorMode}-${config.material}-${
    config.pattern.texture ? "p_tex" : "no_p"
  }-${config.colorMode === "gradient" ? "grad" : "solid"}`;

  return (
    <mesh
      name={name}
      geometry={geometry}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        key={materialKey}
        {...materialProps}
        envMapIntensity={envMapIntensity}
      />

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
            envMapIntensity={envMapIntensity}
          />
        </mesh>
      )}

      {config.mode === "logo" && config.logo.texture && (
        <Decal
          position={[0, 0, 0]} // Center of the mesh bounding box usually
          rotation={[0, 0, 0]}
          scale={1.5} // Reasonable default scale
          map={logoTexture}
          // debug // Uncomment to debug placement
        />
      )}
    </mesh>
  );
}

export interface ShoeTestRef {
  exportGLB: () => void;
  captureScreenshot: () => Promise<Blob | null>;
}

const ShoeTest = forwardRef<ShoeTestRef, ShoeTestProps>(
  (
    {
      layers,
      modelRotation,
      modelPosition,
      modelScale,
      envMapIntensity,
      onModelLoaded,
    },
    ref
  ) => {
    const { nodes } = useGLTF("/shoe.glb") as any;
    const groupRef = useRef<THREE.Group>(null);
    const { gl, scene, camera } = useThree();

    // Detect meshes on load
    useEffect(() => {
      if (nodes) {
        const meshNames = Object.keys(nodes).filter(
          (key) => nodes[key].isMesh && key !== "Scene"
        );
        if (onModelLoaded) {
          onModelLoaded(meshNames);
        }
      }
    }, [nodes, onModelLoaded]);

    useImperativeHandle(ref, () => ({
      exportGLB: () => {
        if (!groupRef.current) return;
        const exporter = new GLTFExporter();
        exporter.parse(
          groupRef.current,
          (gltf) => {
            const blob = new Blob([gltf as ArrayBuffer], {
              type: "application/octet-stream",
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "my-custom-shoe.glb";
            link.click();
            URL.revokeObjectURL(url);
          },
          (error) => {
            console.error("An error happened during GLB export:", error);
          },
          { binary: true }
        );
      },
      captureScreenshot: async () => {
        // Ensure we render at least once before capturing
        gl.render(scene, camera);
        return new Promise((resolve) => {
          gl.domElement.toBlob((blob) => {
            resolve(blob);
          }, "image/png");
        });
      },
    }));

    // Sanitize props to prevent NaN from crashing Three.js
    const safeRotation = isNaN(modelRotation) ? 0 : modelRotation;
    const safePosition = modelPosition.map((p) => (isNaN(p) ? 0 : p)) as [
      number,
      number,
      number
    ];
    const safeScale = isNaN(modelScale) || modelScale <= 0 ? 1 : modelScale;

    // Render only the parts that are in our layers config (or all valid meshes)
    // The original code filtered by keys in 'colors'. We'll use keys in 'layers'.

    return (
      <group
        rotation={[0, (safeRotation * Math.PI) / 180, 0]}
        position={new THREE.Vector3(...safePosition)}
        scale={[safeScale, safeScale, safeScale]}
      >
        <Center>
          <group ref={groupRef}>
            {Object.keys(nodes)
              .filter((key) => nodes[key].isMesh && key !== "Scene")
              .map((name) => {
                const node = nodes[name];
                const config = layers[name] || defaultLayerConfig;

                return (
                  <ShoePart
                    key={name}
                    name={name}
                    geometry={node.geometry}
                    position={node.position}
                    rotation={node.rotation}
                    scale={node.scale}
                    config={config}
                    envMapIntensity={envMapIntensity}
                  />
                );
              })}
          </group>
        </Center>
      </group>
    );
  }
);

export default ShoeTest;
