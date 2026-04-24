import { Palate, Finish, AromaGroup } from "../constants/types";

export function generatePalateText(palate: Palate, isRed: boolean): string {
  const parts: string[] = [];

  const bodyMap: Record<string, string> = {
    LIGHT: "Light", MEDIUM: "Medium", FULL: "Full",
  };
  const acidityMap: Record<string, string> = {
    LOW: "soft acidity", MEDIUM: "balanced acidity", HIGH: "vibrant acidity",
  };
  const sweetnessMap: Record<string, string> = {
    BONE_DRY: "bone dry", DRY: "dry", OFF_DRY: "off-dry",
    MEDIUM: "medium sweet", SWEET: "sweet",
  };
  const tanninMap: Record<string, string> = {
    LOW: "soft tannins", MEDIUM: "medium tannins", HIGH: "grippy tannins",
  };

  if (palate.body && palate.acidity) {
    parts.push(
      `${bodyMap[palate.body]}-bodied with ${acidityMap[palate.acidity]}`
    );
  } else if (palate.body) {
    parts.push(`${bodyMap[palate.body]}-bodied`);
  }

  if (palate.sweetness && palate.sweetness !== "DRY") {
    parts.push(sweetnessMap[palate.sweetness]);
  } else if (palate.sweetness === "DRY") {
    parts.push("dry");
  }

  if (isRed && palate.tannin) {
    parts.push(tanninMap[palate.tannin]);
  }

  return parts.join(", ") || "Well-balanced on the palate";
}

export function generateFinishText(finish: Finish): string {
  const lengthMap: Record<string, string> = {
    SHORT: "Short", MEDIUM: "Medium", LONG: "Long",
  };
  if (!finish.length && finish.character.length === 0) return "";

  const length = finish.length ? lengthMap[finish.length] : "Medium";
  const chars = finish.character.join(" and ");

  if (chars) return `${length} finish with ${chars}`;
  return `${length} finish`;
}

export function selectTopAromaKeywords(
  aromaGroups: AromaGroup[],
  maxCount = 3
): string[] {
  const all = aromaGroups.flatMap((g) => g.selected);
  const priority = all.filter((t) => t.length <= 5);
  const rest = all.filter((t) => t.length > 5);
  return [...priority, ...rest].slice(0, maxCount);
}

export function generateAutoTop3(
  aromaGroups: AromaGroup[],
  palate?: Palate
): string[] {
  const aromaKeywords = selectTopAromaKeywords(aromaGroups, 2);
  const flavorKeywords = palate?.flavor.slice(0, 1) ?? [];
  return [...aromaKeywords, ...flavorKeywords].slice(0, 3);
}
