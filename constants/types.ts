export type WineType = "WHITE" | "RED" | "SPARKLING" | "ROSE" | "DESSERT";
export type TastingMode = "QUICK" | "DEEP";
export type StyleType =
  | "CLASSIC_BLACK"
  | "MINIMAL_WHITE"
  | "MODERN_DARK"
  | "VINTAGE_LABEL"
  | "MZ_PINK"
  | "MZ_MINIMAL"
  | "MZ_NOIR"
  | "MZ_SAGE"
  | "GRAPHIC_POP"
  | "MOOD_FILM";

export type FontKey = "serif" | "sans" | "display" | "handwritten";
export type TextAlign = "left" | "center" | "right";
export type TextPosition = "top" | "center" | "bottom";

export interface BlockStyle {
  textColor?: string;
  fontScale?: number;   // multiplier on top of global scale
  bold?: boolean;
  italic?: boolean;
  hidden?: boolean;
  bgColor?: string;     // background tint for the block
}

export type Sweetness = "BONE_DRY" | "DRY" | "OFF_DRY" | "MEDIUM" | "SWEET";
export type AcidityLevel = "LOW" | "MEDIUM" | "HIGH";
export type BodyLevel = "LIGHT" | "MEDIUM" | "FULL";
export type TanninLevel = "LOW" | "MEDIUM" | "HIGH";
export type BubbleLevel = "FINE" | "MEDIUM" | "COARSE";
export type FinishLength = "SHORT" | "MEDIUM" | "LONG";

export interface AromaGroup {
  groupId: string;
  groupName: string;
  selected: string[];
}

export interface Palate {
  sweetness?: Sweetness;
  acidity?: AcidityLevel;
  body?: BodyLevel;
  tannin?: TanninLevel;
  bubble?: BubbleLevel;
  flavor: string[];
}

export interface Structure {
  body: number;
  acidity: number;
  sweetness: number;
  tannin: number;
}

export interface Finish {
  length?: FinishLength;
  character: string[];
}

export interface WineTasting {
  id?: string;
  userId?: string;
  wineType: WineType;
  tastingMode: TastingMode;
  wineName: string;
  vintage?: number | null;
  grape?: string;
  region?: string;
  servingType?: "BOTTLE" | "GLASS";
  rating: number;
  aromaGroups: AromaGroup[];
  palate?: Palate;
  structure?: Structure;
  finish?: Finish;
  overallImpression?: string;
  top3Features: string[];
  foodPairing: string[];
  comment?: string;
  rebuy?: boolean;
  photoUrl?: string;
  styleType: StyleType;
  /* customisation */
  customBgColor?: string;
  customFontKey?: FontKey;
  customFontScale?: number;     // 0.7 | 0.85 | 1.0 | 1.2 | 1.4
  customTextAlign?: TextAlign;
  customTextColor?: string;     // hex — overrides style's text color
  customBold?: boolean;
  customItalic?: boolean;
  elementPositions?: Record<string, { x: number; y: number }>;
  blockStyles?: Record<string, BlockStyle>;
  stickers: string[];
  imageUrl?: string;
  sessionId?: string;
  isPublic: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface StyleConfig {
  id: StyleType;
  name: string;
  font: { heading: string; body: string };
  colors: { bg: string; text: string; accent: string; muted: string; border: string };
  layout: "centered" | "left-aligned" | "editorial";
  textDensity: "minimal" | "medium" | "full";
  graphStyle: "radar" | "bar" | "none";
  showFields: (keyof WineTasting)[];
}

export interface TastingSession {
  id: string;
  hostUserId: string;
  sessionCode: string;
  title: string;
  wines: SessionWine[];
  participantCount: number;
  status: "ACTIVE" | "CLOSED";
  createdAt: string;
}

export interface SessionWine {
  id: string;
  name: string;
  vintage?: number;
  photoUrl?: string;
  order: number;
}

export const FONT_MAP: Record<FontKey, { heading: string; body: string }> = {
  serif:       { heading: "PlayfairDisplay_700Bold",  body: "Inter_400Regular" },
  sans:        { heading: "Inter_600SemiBold",        body: "NotoSansKR_400Regular" },
  display:     { heading: "SpaceGrotesk_700Bold",     body: "SpaceGrotesk_400Regular" },
  handwritten: { heading: "Caveat_700Bold",           body: "NotoSansKR_300Light" },
};

export const STICKER_LIST = [
  { id: "wine",       emoji: "🍷" },
  { id: "champagne",  emoji: "🥂" },
  { id: "sparkle",    emoji: "✨" },
  { id: "rose",       emoji: "🌹" },
  { id: "bottle",     emoji: "🍾" },
  { id: "heart",      emoji: "❤️" },
  { id: "star",       emoji: "⭐" },
  { id: "fire",       emoji: "🔥" },
  { id: "leaf",       emoji: "🌿" },
  { id: "grape",      emoji: "🍇" },
  { id: "moon",       emoji: "🌙" },
  { id: "sun",        emoji: "☀️" },
  { id: "music",      emoji: "🎵" },
  { id: "check",      emoji: "✅" },
  { id: "good",       emoji: "👍" },
  { id: "gem",        emoji: "💎" },
];

export const TEXT_PALETTE = [
  "#000000", "#ffffff", "#F5F0E8", "#C9A84C",
  "#8b2635", "#333333", "#666666", "#aaaaaa",
  "#1a2e4a", "#1e4035", "#3d1f6e", "#f06292",
  "#e03030", "#f5c518", "#2d6a4f", "#b5451b",
];

export const BG_PALETTE = [
  "#0a0a0a", "#1a1a1a", "#111122", "#1a0d05",
  "#FFFFFF", "#f5ede0", "#fff8f0", "#f0f0f0",
  "#8b2635", "#C9A84C", "#2d1b2e", "#1a2018",
];
