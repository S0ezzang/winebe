import { create } from "zustand";
import { WineTasting, WineType, TastingMode, StyleType, FontKey, TextAlign, BlockStyle, AromaGroup } from "../constants/types";
import { AROMA_GROUPS } from "../constants/aromaData";

const defaultAromaGroups = (): AromaGroup[] =>
  AROMA_GROUPS.map((g) => ({ groupId: g.id, groupName: g.name, selected: [] }));

const defaultTasting = (): Partial<WineTasting> => ({
  wineType: "RED",
  tastingMode: "QUICK",
  wineName: "",
  vintage: undefined,
  grape: "",
  region: "",
  rating: 4.0,
  aromaGroups: defaultAromaGroups(),
  palate: { flavor: [] },
  structure: { body: 3, acidity: 3, sweetness: 1, tannin: 2 },
  finish: { character: [] },
  top3Features: [],
  foodPairing: [],
  comment: "",
  styleType: "CLASSIC_BLACK",
  customBgColor: undefined,
  customFontKey: undefined,
  customFontScale: 1.0,
  customTextAlign: "left",
  customTextColor: undefined,
  customBold: false,
  customItalic: false,
  elementPositions: {},
  blockStyles: {},
  stickers: [],
  isPublic: false,
});

interface TastingState {
  draft: Partial<WineTasting>;
  step: number;
  setStep: (step: number) => void;
  setWineType: (type: WineType) => void;
  setMode: (mode: TastingMode) => void;
  updateDraft: (data: Partial<WineTasting>) => void;
  toggleAromaTag: (groupId: string, tag: string) => void;
  setStructureValue: (key: keyof NonNullable<WineTasting["structure"]>, val: number) => void;
  setStyleType: (style: StyleType) => void;
  setCustomBg: (color: string | undefined) => void;
  setCustomFont: (font: FontKey | undefined) => void;
  setCustomFontScale: (scale: number) => void;
  setCustomTextAlign: (align: TextAlign) => void;
  setCustomTextColor: (color: string | undefined) => void;
  setCustomBold: (v: boolean) => void;
  setCustomItalic: (v: boolean) => void;
  setElementPosition: (id: string, x: number, y: number) => void;
  resetElementPositions: () => void;
  setBlockStyle: (blockId: string, style: Partial<BlockStyle>) => void;
  resetBlockStyles: () => void;
  toggleSticker: (id: string) => void;
  resetDraft: () => void;
}

export const useTastingStore = create<TastingState>((set) => ({
  draft: defaultTasting(),
  step: 0,

  setStep: (step) => set({ step }),
  setWineType: (wineType) => set((s) => ({ draft: { ...s.draft, wineType } })),
  setMode: (tastingMode) => set((s) => ({ draft: { ...s.draft, tastingMode } })),
  updateDraft: (data) => set((s) => ({ draft: { ...s.draft, ...data } })),

  toggleAromaTag: (groupId, tag) =>
    set((s) => {
      const groups = (s.draft.aromaGroups ?? defaultAromaGroups()).map((g) => {
        if (g.groupId !== groupId) return g;
        const selected = g.selected.includes(tag)
          ? g.selected.filter((t) => t !== tag)
          : [...g.selected, tag];
        return { ...g, selected };
      });
      return { draft: { ...s.draft, aromaGroups: groups } };
    }),

  setStructureValue: (key, val) =>
    set((s) => ({
      draft: {
        ...s.draft,
        structure: { ...(s.draft.structure ?? { body: 3, acidity: 3, sweetness: 1, tannin: 2 }), [key]: val },
      },
    })),

  setStyleType: (styleType) => set((s) => ({ draft: { ...s.draft, styleType } })),
  setCustomBg: (customBgColor) => set((s) => ({ draft: { ...s.draft, customBgColor } })),
  setCustomFont: (customFontKey) => set((s) => ({ draft: { ...s.draft, customFontKey } })),
  setCustomFontScale: (customFontScale) => set((s) => ({ draft: { ...s.draft, customFontScale } })),
  setCustomTextAlign: (customTextAlign) => set((s) => ({ draft: { ...s.draft, customTextAlign } })),
  setCustomTextColor: (customTextColor) => set((s) => ({ draft: { ...s.draft, customTextColor } })),
  setCustomBold: (customBold) => set((s) => ({ draft: { ...s.draft, customBold } })),
  setCustomItalic: (customItalic) => set((s) => ({ draft: { ...s.draft, customItalic } })),

  setElementPosition: (id, x, y) =>
    set((s) => ({
      draft: {
        ...s.draft,
        elementPositions: { ...(s.draft.elementPositions ?? {}), [id]: { x, y } },
      },
    })),

  resetElementPositions: () =>
    set((s) => ({ draft: { ...s.draft, elementPositions: {} } })),

  setBlockStyle: (blockId, style) =>
    set((s) => ({
      draft: {
        ...s.draft,
        blockStyles: {
          ...(s.draft.blockStyles ?? {}),
          [blockId]: { ...(s.draft.blockStyles?.[blockId] ?? {}), ...style },
        },
      },
    })),

  resetBlockStyles: () =>
    set((s) => ({ draft: { ...s.draft, blockStyles: {} } })),

  toggleSticker: (id) =>
    set((s) => {
      const current = s.draft.stickers ?? [];
      const next = current.includes(id)
        ? current.filter((s) => s !== id)
        : [...current, id];
      return { draft: { ...s.draft, stickers: next } };
    }),

  resetDraft: () => set({ draft: defaultTasting(), step: 0 }),
}));
