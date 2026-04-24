import { StyleConfig, WineTasting } from "./types";

export const STYLE_CONFIGS: StyleConfig[] = [
  {
    id: "CLASSIC_BLACK",
    name: "Classic Black",
    font: { heading: "PlayfairDisplay_700Bold", body: "Inter_400Regular" },
    colors: { bg: "#0a0a0a", text: "#F5F0E8", accent: "#C9A84C", muted: "#6b6b6b", border: "#1a1a1a" },
    layout: "centered", textDensity: "full", graphStyle: "bar",
    showFields: ["wineName","vintage","region","grape","rating","aromaGroups","palate","structure","finish","overallImpression","comment","foodPairing"],
  },
  {
    id: "MINIMAL_WHITE",
    name: "Minimal White",
    font: { heading: "Inter_600SemiBold", body: "Inter_400Regular" },
    colors: { bg: "#FFFFFF", text: "#0a0a0a", accent: "#8B1A1A", muted: "#9ca3af", border: "#e5e7eb" },
    layout: "left-aligned", textDensity: "medium", graphStyle: "none",
    showFields: ["wineName","vintage","region","rating","aromaGroups","palate","comment","foodPairing"],
  },
  {
    id: "VINTAGE_LABEL",
    name: "Vintage Label",
    font: { heading: "PlayfairDisplay_700Bold", body: "Inter_400Regular" },
    colors: { bg: "#f5ede0", text: "#3a1a0a", accent: "#8b2635", muted: "#7a3a25", border: "#8b263333" },
    layout: "centered", textDensity: "medium", graphStyle: "none",
    showFields: ["wineName","vintage","region","rating","aromaGroups","comment"],
  },
  {
    id: "MODERN_DARK",
    name: "Modern Dark",
    font: { heading: "SpaceGrotesk_700Bold", body: "SpaceGrotesk_400Regular" },
    colors: { bg: "#111111", text: "#FFFFFF", accent: "#C9A84C", muted: "#555555", border: "#222222" },
    layout: "editorial", textDensity: "minimal", graphStyle: "none",
    showFields: ["wineName","vintage","rating","aromaGroups","comment"],
  },
  {
    id: "MZ_PINK",
    name: "MZ Pink",
    font: { heading: "SpaceGrotesk_700Bold", body: "SpaceGrotesk_400Regular" },
    colors: { bg: "#1a0a12", text: "#fce4ec", accent: "#f06292", muted: "#ad5a6e", border: "#3d1a28" },
    layout: "editorial", textDensity: "minimal", graphStyle: "none",
    showFields: ["wineName","vintage","rating","aromaGroups","comment"],
  },
  {
    id: "MZ_MINIMAL",
    name: "MZ Minimal",
    font: { heading: "Inter_600SemiBold", body: "Inter_400Regular" },
    colors: { bg: "#fafafa", text: "#111111", accent: "#111111", muted: "#888888", border: "#eeeeee" },
    layout: "left-aligned", textDensity: "minimal", graphStyle: "none",
    showFields: ["wineName","vintage","rating","comment"],
  },
  {
    id: "MZ_NOIR",
    name: "MZ Noir",
    font: { heading: "SpaceGrotesk_700Bold", body: "SpaceGrotesk_400Regular" },
    colors: { bg: "#0d0d1a", text: "#e8e8ff", accent: "#7c6cff", muted: "#444477", border: "#1a1a33" },
    layout: "editorial", textDensity: "minimal", graphStyle: "none",
    showFields: ["wineName","vintage","rating","aromaGroups","comment"],
  },
  {
    id: "MZ_SAGE",
    name: "MZ Sage",
    font: { heading: "Inter_600SemiBold", body: "NotoSansKR_400Regular" },
    colors: { bg: "#1a2018", text: "#d4e8c8", accent: "#7db87a", muted: "#4a6048", border: "#2a3028" },
    layout: "left-aligned", textDensity: "minimal", graphStyle: "none",
    showFields: ["wineName","vintage","rating","aromaGroups","comment"],
  },
];

export const MVP_STYLES = STYLE_CONFIGS;
