import AsyncStorage from "@react-native-async-storage/async-storage";
import { WineTasting } from "../constants/types";

const KEY = "winebe:tastings";

export type SavedTasting = Partial<WineTasting> & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export async function saveTastingLocal(
  draft: Partial<WineTasting>
): Promise<SavedTasting> {
  const existing = await loadAllTastings();
  const now = new Date().toISOString();

  const record: SavedTasting = {
    ...draft,
    id: draft.id ?? `local-${Date.now()}`,
    createdAt: draft.createdAt ?? now,
    updatedAt: now,
  };

  const updated = [record, ...existing.filter((t) => t.id !== record.id)];
  await AsyncStorage.setItem(KEY, JSON.stringify(updated));
  return record;
}

export async function loadAllTastings(): Promise<SavedTasting[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedTasting[];
  } catch {
    return [];
  }
}

export async function loadTastingsByDate(
  year: number,
  month: number
): Promise<Record<string, SavedTasting[]>> {
  const all = await loadAllTastings();
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const map: Record<string, SavedTasting[]> = {};

  for (const t of all) {
    const date = t.createdAt?.slice(0, 10);
    if (!date?.startsWith(prefix)) continue;
    if (!map[date]) map[date] = [];
    map[date].push(t);
  }
  return map;
}

export async function deleteTasting(id: string): Promise<void> {
  const existing = await loadAllTastings();
  await AsyncStorage.setItem(
    KEY,
    JSON.stringify(existing.filter((t) => t.id !== id))
  );
}

export async function clearAllTastings(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
