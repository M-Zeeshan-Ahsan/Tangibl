import { MaterialType } from "@/types";

// Material Presets
export interface MaterialPreset {
  id: string;
  name: string;
  type: MaterialType;
  color: string;
}

export const MATERIAL_LIBRARY: MaterialPreset[] = [
  // Leather
  {
    id: "leather_black",
    name: "Black Leather",
    type: "leather",
    color: "#1a1a1a",
  },
  {
    id: "leather_brown",
    name: "Brown Leather",
    type: "leather",
    color: "#8b4513",
  },
  {
    id: "leather_white",
    name: "White Leather",
    type: "leather",
    color: "#ffffff",
  },
  { id: "leather_red", name: "Red Leather", type: "leather", color: "#8b0000" },
  { id: "leather_tan", name: "Tan Leather", type: "leather", color: "#d2b48c" },

  // Metal
  { id: "metal_silver", name: "Silver", type: "metal", color: "#c0c0c0" },
  { id: "metal_gold", name: "Gold", type: "metal", color: "#ffd700" },
  { id: "metal_rose", name: "Rose Gold", type: "metal", color: "#b76e79" },
  { id: "metal_black", name: "Black Metal", type: "metal", color: "#2b2b2b" },

  // Knit
  { id: "knit_grey", name: "Grey Knit", type: "knit", color: "#808080" },
  { id: "knit_blue", name: "Blue Knit", type: "knit", color: "#00008b" },
  { id: "knit_red", name: "Red Knit", type: "knit", color: "#dc143c" },

  // Synthetic
  { id: "syn_neon", name: "Neon Yellow", type: "synthetic", color: "#ccff00" },
  { id: "syn_black", name: "Black Synth", type: "synthetic", color: "#111111" },
  { id: "syn_white", name: "White Synth", type: "synthetic", color: "#f5f5f5" },
];

export const PATTERN_LIBRARY = [
  { name: "Camouflage", path: "/textures/camouflage.jpg", category: "other" },
  {
    name: "Carbon Fiber",
    path: "/textures/carbon_fiber.jpg",
    category: "mesh",
  },
  {
    name: "Checkerboard",
    path: "/textures/checkerboard.jpg",
    category: "mesh",
  },
  { name: "Denim", path: "/textures/denim.jpg", category: "other" },
  {
    name: "Leather Pattern",
    path: "/textures/leather_pattern.jpg",
    category: "leather",
  },
  {
    name: "Metal Brushed",
    path: "/textures/metal_brushed.jpg",
    category: "mesh",
  },
  { name: "Wood", path: "/textures/wood.jpg", category: "other" },
];

export const LOGO_LIBRARY = [
  { name: "Amazon", path: "/logo/amazon.png" },
  { name: "Google", path: "/logo/google.png" },
  { name: "Microsoft", path: "/logo/microsoft.png" },
  { name: "Question", path: "/logo/question.png" },
];
