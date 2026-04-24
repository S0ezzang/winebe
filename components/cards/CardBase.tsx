import { WineTasting, FontKey, FONT_MAP } from "../../constants/types";
import { selectTopAromaKeywords, generatePalateText, generateFinishText } from "../../lib/textGenerator";

export interface CardProps {
  tasting: Partial<WineTasting>;
  size?: number;
}

export function getEffectiveColors(
  tasting: Partial<WineTasting>,
  defaultBg: string,
  defaultText: string,
  defaultAccent: string,
  defaultMuted: string,
  defaultBorder: string,
) {
  return {
    bg:     tasting.customBgColor ?? defaultBg,
    text:   defaultText,
    accent: defaultAccent,
    muted:  defaultMuted,
    border: defaultBorder,
  };
}

export function getEffectiveFonts(
  tasting: Partial<WineTasting>,
  defaultHeading: string,
  defaultBody: string,
) {
  if (tasting.customFontKey) {
    return FONT_MAP[tasting.customFontKey];
  }
  return { heading: defaultHeading, body: defaultBody };
}

export function getRatingStars(rating: number): string {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(empty);
}

export function getAromaKeywords(tasting: Partial<WineTasting>): string[] {
  if (!tasting.aromaGroups) return [];
  return selectTopAromaKeywords(tasting.aromaGroups, 3);
}

export function getPalateText(tasting: Partial<WineTasting>): string {
  if (!tasting.palate) return "";
  return generatePalateText(tasting.palate, tasting.wineType === "RED");
}

export function getFinishText(tasting: Partial<WineTasting>): string {
  if (!tasting.finish) return "";
  return generateFinishText(tasting.finish);
}
