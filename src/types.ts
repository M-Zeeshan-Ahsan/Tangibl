export type Mode = "material" | "color" | "pattern" | "logo";
export type ColorMode = "solid" | "gradient" | "texture";

export type MaterialType = "leather" | "metal" | "knit" | "synthetic";

export type StitchType =
  | "none"
  | "straight"
  | "zigzag"
  | "double"
  | "decorative";

export interface LayerConfig {
  mode: Mode;
  colorMode: ColorMode;
  color: string;
  gradient: {
    colors: [string, string];
    rotation: number;
  };
  pattern: {
    texture: string | null;
    scale: number;
    opacity: number;
  };
  logo: {
    texture: string | null;
  };
  material: MaterialType;
  materialRoughness: number;
  stitch: {
    type: StitchType;
    color: string;
  };
}

export const defaultLayerConfig: LayerConfig = {
  mode: "color",
  colorMode: "solid",
  color: "#ffffff",
  gradient: {
    colors: ["#ffffff", "#000000"],
    rotation: 0,
  },
  pattern: {
    texture: null,
    scale: 1,
    opacity: 1,
  },
  logo: {
    texture: null,
  },
  material: "leather",
  materialRoughness: 0.5,
  stitch: {
    type: "none",
    color: "#000000",
  },
};
