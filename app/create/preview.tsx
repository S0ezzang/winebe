import {
  View, Text, Pressable, ScrollView,
  Alert, ActivityIndicator, PanResponder, Animated, Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRef, useState, useCallback } from "react";
import { useRouter } from "expo-router";
import ViewShot from "react-native-view-shot";
import * as MediaLibrary from "expo-media-library";
import { useTastingStore } from "../../stores/tastingStore";
import { useSessionStore } from "../../stores/sessionStore";
import { saveTastingLocal } from "../../lib/storage";
import { submitSessionTasting } from "../../lib/session";
import { WineTasting, FONT_MAP, TEXT_PALETTE, BlockStyle } from "../../constants/types";
import { STYLE_CONFIGS } from "../../constants/styleConfigs";
import { selectTopAromaKeywords } from "../../lib/textGenerator";
import Svg, { Circle, Rect, Defs, Pattern } from "react-native-svg";

const BG_SCREEN = "#ffffff";
const ACCENT = "#8b2635";
const TEXT_SCREEN = "#111111";
const CARD_SIZE = 300;

const PAN_THRESHOLD = 6;

const DEFAULTS: Record<string, { x: number; y: number }> = {
  name:    { x: 24, y: 28 },
  rating:  { x: 24, y: 148 },
  aroma:   { x: 24, y: 196 },
  comment: { x: 24, y: 246 },
};

const BLOCK_LABELS: Record<string, string> = {
  name:    "와인 이름",
  rating:  "평점",
  aroma:   "아로마",
  comment: "코멘트",
};

/* ─── Draggable + Selectable block ─── */
function DraggableBlock({
  id, initPos, selected, onTap, onRelease, style: blockStyle, children,
}: {
  id: string;
  initPos: { x: number; y: number };
  selected: boolean;
  onTap: () => void;
  onRelease: (id: string, x: number, y: number) => void;
  style?: BlockStyle;
  children: React.ReactNode;
}) {
  const pan = useRef(new Animated.ValueXY({ x: initPos.x, y: initPos.y })).current;
  const isDragging = useRef(false);

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > PAN_THRESHOLD || Math.abs(g.dy) > PAN_THRESHOLD,
      onPanResponderGrant: () => {
        isDragging.current = false;
        pan.setOffset({ x: (pan.x as any)._value, y: (pan.y as any)._value });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: (_, g) => {
        if (Math.abs(g.dx) > PAN_THRESHOLD || Math.abs(g.dy) > PAN_THRESHOLD) {
          isDragging.current = true;
        }
        Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false })(_, g);
      },
      onPanResponderRelease: (_) => {
        pan.flattenOffset();
        if (!isDragging.current) {
          onTap();
        } else {
          const nx = Math.max(0, Math.min(CARD_SIZE - 20, (pan.x as any)._value));
          const ny = Math.max(0, Math.min(CARD_SIZE - 20, (pan.y as any)._value));
          pan.setValue({ x: nx, y: ny });
          onRelease(id, nx, ny);
        }
        isDragging.current = false;
      },
    })
  ).current;

  if (blockStyle?.hidden) return null;

  return (
    <Animated.View
      {...responder.panHandlers}
      style={{
        position: "absolute",
        transform: pan.getTranslateTransform(),
        borderWidth: selected ? 1.5 : 0,
        borderColor: selected ? "rgba(139,38,53,0.8)" : "transparent",
        borderStyle: "dashed",
        borderRadius: 4,
        padding: selected ? 3 : 0,
        backgroundColor: blockStyle?.bgColor,
      }}
    >
      {/* Selection corner handles */}
      {selected && (
        <>
          {[[-4,-4],["auto",-4],[-4,"auto"],["auto","auto"]].map(([t,l], i) => (
            <View key={i} style={{ position: "absolute", top: t as number, left: l as number, width: 8, height: 8, borderRadius: 2, backgroundColor: ACCENT }} />
          ))}
        </>
      )}
      {children}
    </Animated.View>
  );
}

/* ─── Card canvas ─── */
function CardCanvas({
  draft, selectedId, onSelect, onPositionChange,
}: {
  draft: Partial<WineTasting>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onPositionChange: (id: string, x: number, y: number) => void;
}) {
  const config     = STYLE_CONFIGS.find((c) => c.id === draft.styleType) ?? STYLE_CONFIGS[0];
  const bg         = draft.customBgColor ?? config.colors.bg;
  const globalScale = draft.customFontScale ?? 1.0;
  const align      = draft.customTextAlign ?? "left";
  const fonts      = draft.customFontKey ? FONT_MAP[draft.customFontKey] : config.font;
  const pos        = draft.elementPositions ?? {};
  const blockStyles = draft.blockStyles ?? {};
  const r          = CARD_SIZE / 360;

  const globalTextColor = draft.customTextColor ?? config.colors.text;
  const globalBold      = draft.customBold ?? false;
  const globalItalic    = draft.customItalic ?? false;

  const boldMap: Record<string, string> = {
    "Inter_400Regular": "Inter_600SemiBold",
    "NotoSansKR_300Light": "NotoSansKR_500Medium",
    "NotoSansKR_400Regular": "NotoSansKR_500Medium",
    "SpaceGrotesk_400Regular": "SpaceGrotesk_700Bold",
  };

  function resolveStyle(blockId: string) {
    const bs = blockStyles[blockId] ?? {};
    const sc    = (globalScale) * (bs.fontScale ?? 1.0);
    const bold  = bs.bold ?? globalBold;
    const ital  = bs.italic ?? globalItalic;
    const color = bs.textColor ?? globalTextColor;
    const hFont = bold ? (boldMap[fonts.heading] ?? fonts.heading) : fonts.heading;
    const bFont = bold ? (boldMap[fonts.body]    ?? fonts.body)    : fonts.body;
    return { sc, bold, ital, color, hFont, bFont };
  }

  const aromaKw = selectTopAromaKeywords(draft.aromaGroups ?? [], 3);
  const stars   = "★".repeat(Math.floor(draft.rating ?? 0)) +
    ((draft.rating ?? 0) % 1 >= 0.5 ? "½" : "") +
    "☆".repeat(5 - Math.ceil(draft.rating ?? 0));

  return (
    <Pressable onPress={() => onSelect(null)} style={{ width: CARD_SIZE, height: CARD_SIZE, backgroundColor: bg, overflow: "hidden" }}>

      {/* Photo background */}
      {draft.photoUrl ? (
        <>
          <Image source={{ uri: draft.photoUrl }} style={{ position: "absolute", width: CARD_SIZE, height: CARD_SIZE }} resizeMode="cover" />
          <View style={{ position: "absolute", width: CARD_SIZE, height: CARD_SIZE, backgroundColor: "rgba(0,0,0,0.45)" }} />
        </>
      ) : null}

      {/* Name block */}
      {(() => {
        const { sc, bold, ital, color, hFont, bFont } = resolveStyle("name");
        return (
          <DraggableBlock id="name" initPos={pos.name ?? DEFAULTS.name}
            selected={selectedId === "name"} onTap={() => onSelect("name")}
            onRelease={onPositionChange} style={blockStyles.name}>
            <View>
              {(draft.region || draft.wineType) && (
                <Text style={{ color: config.colors.accent, fontSize: 9*r*sc, letterSpacing: 2, fontFamily: bFont, textAlign: align }}>
                  {draft.wineType?.toUpperCase()}{draft.region ? ` · ${draft.region}` : ""}
                </Text>
              )}
              <Text style={{ color, fontSize: 22*r*sc, fontFamily: hFont, lineHeight: 26*r*sc, textAlign: align, fontWeight: bold ? "700" : "400", fontStyle: ital ? "italic" : "normal" }} numberOfLines={2}>
                {draft.wineName || "WINE NAME"}
              </Text>
              {draft.vintage ? (
                <Text style={{ color: `${color}99`, fontSize: 12*r*sc, fontFamily: bFont, textAlign: align, fontStyle: ital ? "italic" : "normal" }}>
                  {draft.vintage}
                </Text>
              ) : null}
            </View>
          </DraggableBlock>
        );
      })()}

      {/* Rating block */}
      {(() => {
        const { sc, bold, ital, color, bFont } = resolveStyle("rating");
        return (
          <DraggableBlock id="rating" initPos={pos.rating ?? DEFAULTS.rating}
            selected={selectedId === "rating"} onTap={() => onSelect("rating")}
            onRelease={onPositionChange} style={blockStyles.rating}>
            <Text style={{ color: config.colors.accent, fontSize: 20*r*sc, letterSpacing: 2, textAlign: align, fontWeight: bold ? "700" : "400", fontStyle: ital ? "italic" : "normal" }}>
              {stars}{"  "}
              <Text style={{ fontSize: 14*r*sc, fontFamily: bFont, color }}>{(draft.rating ?? 0).toFixed(1)}</Text>
            </Text>
          </DraggableBlock>
        );
      })()}

      {/* Aroma block */}
      {aromaKw.length > 0 && (() => {
        const { sc, bold, ital, color, bFont } = resolveStyle("aroma");
        return (
          <DraggableBlock id="aroma" initPos={pos.aroma ?? DEFAULTS.aroma}
            selected={selectedId === "aroma"} onTap={() => onSelect("aroma")}
            onRelease={onPositionChange} style={blockStyles.aroma}>
            <Text style={{ color, fontSize: 11*r*sc, fontFamily: bFont, letterSpacing: 1, textAlign: align, fontWeight: bold ? "700" : "400", fontStyle: ital ? "italic" : "normal" }}>
              {aromaKw.join("  ·  ")}
            </Text>
          </DraggableBlock>
        );
      })()}

      {/* Comment block */}
      {draft.comment && (() => {
        const { sc, bold, ital, color, hFont } = resolveStyle("comment");
        return (
          <DraggableBlock id="comment" initPos={pos.comment ?? DEFAULTS.comment}
            selected={selectedId === "comment"} onTap={() => onSelect("comment")}
            onRelease={onPositionChange} style={blockStyles.comment}>
            <Text style={{ color, fontSize: 13*r*sc, fontFamily: hFont, fontStyle: ital ? "italic" : "normal", textAlign: align, fontWeight: bold ? "700" : "400" }}>
              "{draft.comment}"
            </Text>
          </DraggableBlock>
        );
      })()}

      {/* Bottom divider */}
      {!selectedId && (
        <View style={{ position: "absolute", bottom: 22, left: 24, right: 24, height: 1, backgroundColor: config.colors.border ?? `${config.colors.muted}44` }} />
      )}

      {/* Edit hint */}
      {selectedId && (
        <View style={{ position: "absolute", bottom: 6, left: 0, right: 0, alignItems: "center" }}>
          <Text style={{ color: "rgba(255,255,255,0.45)", fontSize: 9, fontFamily: "NotoSansKR_300Light" }}>
            드래그해서 위치 이동
          </Text>
        </View>
      )}
    </Pressable>
  );
}

/* ─── Block editing toolbar ─── */
function BlockToolbar({
  blockId, blockStyle, onUpdate, onDeselect,
}: {
  blockId: string;
  blockStyle: BlockStyle;
  onUpdate: (style: Partial<BlockStyle>) => void;
  onDeselect: () => void;
}) {
  const [showColors, setShowColors] = useState(false);

  function ToolBtn({ label, active, onPress, danger, primary }: {
    label: string; active?: boolean; onPress: () => void; danger?: boolean; primary?: boolean;
  }) {
    return (
      <Pressable
        onPress={onPress}
        style={{
          minWidth: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center",
          paddingHorizontal: 8,
          backgroundColor: primary ? ACCENT : active ? `${ACCENT}18` : "#f5f5f5",
          borderWidth: active ? 2 : 1,
          borderColor: primary ? ACCENT : active ? ACCENT : "#e0e0e0",
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: "600", color: primary ? "#fff" : danger ? "#e03030" : active ? ACCENT : "#333" }}>
          {label}
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={{ backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: "#eeeeee", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 }}>
      {/* Block label + Done */}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: ACCENT }} />
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 13, color: TEXT_SCREEN }}>
            {BLOCK_LABELS[blockId] ?? blockId}
          </Text>
        </View>
        <Pressable onPress={onDeselect} style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: ACCENT }}>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 12, color: "#fff" }}>완료 ✓</Text>
        </Pressable>
      </View>

      {/* Tool row */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
        <ToolBtn label="Aa−" onPress={() => onUpdate({ fontScale: Math.max(0.5, (blockStyle.fontScale ?? 1) - 0.15) })} />
        <ToolBtn label="Aa+" onPress={() => onUpdate({ fontScale: Math.min(2.0, (blockStyle.fontScale ?? 1) + 0.15) })} />
        <View style={{ width: 1, backgroundColor: "#e0e0e0", marginHorizontal: 2 }} />
        <ToolBtn label="B"  active={blockStyle.bold}   onPress={() => onUpdate({ bold: !blockStyle.bold })} />
        <ToolBtn label="I"  active={blockStyle.italic} onPress={() => onUpdate({ italic: !blockStyle.italic })} />
        <View style={{ width: 1, backgroundColor: "#e0e0e0", marginHorizontal: 2 }} />
        <ToolBtn label="🎨" active={showColors} onPress={() => setShowColors(!showColors)} />
        <ToolBtn label={blockStyle.hidden ? "👁‍🗨" : "👁"} active={blockStyle.hidden} onPress={() => onUpdate({ hidden: !blockStyle.hidden })} />
        {blockStyle.fontScale !== 1.0 || blockStyle.bold || blockStyle.italic || blockStyle.textColor || blockStyle.hidden ? (
          <ToolBtn label="↺" onPress={() => onUpdate({ fontScale: 1.0, bold: false, italic: false, textColor: undefined, hidden: false, bgColor: undefined })} danger />
        ) : null}
      </ScrollView>

      {/* Color picker */}
      {showColors && (
        <View style={{ marginBottom: 8 }}>
          <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 11, color: "#888", marginBottom: 8 }}>텍스트 색상</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {/* Auto */}
            <Pressable
              onPress={() => onUpdate({ textColor: undefined })}
              style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: "#f0f0f0", borderWidth: blockStyle.textColor === undefined ? 3 : 1.5, borderColor: blockStyle.textColor === undefined ? ACCENT : "#e0e0e0", alignItems: "center", justifyContent: "center" }}
            >
              <Text style={{ fontSize: 12 }}>↺</Text>
            </Pressable>
            {TEXT_PALETTE.map((color) => (
              <Pressable
                key={color}
                onPress={() => onUpdate({ textColor: color })}
                style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: color, borderWidth: blockStyle.textColor === color ? 3 : 1.5, borderColor: blockStyle.textColor === color ? ACCENT : "#e0e0e0" }}
              />
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

/* ─── Main screen ─── */
export default function PreviewScreen() {
  const router = useRouter();
  const { draft, updateDraft, setElementPosition, resetElementPositions, setBlockStyle, resetBlockStyles, resetDraft } = useTastingStore();
  const { session, nickname } = useSessionStore();
  const viewShotRef = useRef<ViewShot>(null);

  const [selectedId, setSelectedId]   = useState<string | null>(null);
  const [saving, setSaving]           = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handlePositionChange = useCallback((id: string, x: number, y: number) => {
    setElementPosition(id, x, y);
  }, [setElementPosition]);

  const handleSelectBlock = useCallback((id: string | null) => {
    setSelectedId(id);
  }, []);

  const handleBlockStyleUpdate = useCallback((style: Partial<BlockStyle>) => {
    if (!selectedId) return;
    setBlockStyle(selectedId, style);
  }, [selectedId, setBlockStyle]);

  async function captureUri(): Promise<string | null> {
    try {
      // Deselect before capture so no selection borders in image
      setSelectedId(null);
      await new Promise((r) => setTimeout(r, 100));
      return await (viewShotRef.current as ViewShot | null)?.capture?.() ?? null;
    } catch { return null; }
  }

  async function handleDownload() {
    setDownloading(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") { Alert.alert("권한 필요", "사진첩 접근 권한이 필요해요."); return; }
      const uri = await captureUri();
      if (!uri) { Alert.alert("캡처 실패"); return; }
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert("저장 완료 🍷", "사진첩에 저장됐어요!");
    } catch { Alert.alert("오류", "다운로드 중 오류가 발생했어요."); }
    finally { setDownloading(false); }
  }

  async function handleSave() {
    if (saveSuccess) return;
    setSaving(true);
    try {
      const saved = await saveTastingLocal(draft);
      updateDraft({ id: saved.id });
      if (draft.sessionId && session?.id) {
        await submitSessionTasting(session.id, nickname || "Guest", draft);
      }
      setSaveSuccess(true);
      setTimeout(() => {
        resetDraft();
        router.replace("/(tabs)");
      }, 1500);
    } catch (e) {
      Alert.alert("저장 오류", String(e));
    } finally {
      setSaving(false);
    }
  }

  const currentBlockStyle = selectedId ? (draft.blockStyles?.[selectedId] ?? {}) : null;
  const hasCustomPositions = Object.keys(draft.elementPositions ?? {}).length > 0;
  const hasCustomBlockStyles = Object.keys(draft.blockStyles ?? {}).length > 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG_SCREEN }}>
      {/* 저장 성공 배너 */}
      {saveSuccess && (
        <View style={{
          position: "absolute", top: 0, left: 0, right: 0, zIndex: 999,
          backgroundColor: ACCENT, paddingVertical: 14,
          alignItems: "center", justifyContent: "center",
        }}>
          <Text style={{ color: "#fff", fontFamily: "NotoSansKR_500Medium", fontSize: 15 }}>
            🍷 저장 완료! 홈으로 이동 중...
          </Text>
        </View>
      )}

      {/* Dot texture */}
      <View style={{ position: "absolute", inset: 0 }} pointerEvents="none">
        <Svg width="100%" height="100%" style={{ opacity: 0.06 }}>
          <Defs>
            <Pattern id="dotsPrev" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
              <Circle cx="2" cy="2" r="1" fill={ACCENT} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#dotsPrev)" />
        </Svg>
      </View>

      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 14, flexDirection: "row", alignItems: "center", paddingBottom: 8 }}>
        <Pressable onPress={() => router.back()} style={{ paddingRight: 12, paddingVertical: 6 }}>
          <Text style={{ color: ACCENT, fontSize: 22 }}>←</Text>
        </Pressable>
        <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 24, color: TEXT_SCREEN, flex: 1 }}>미리보기</Text>
        {(hasCustomPositions || hasCustomBlockStyles) && (
          <Pressable onPress={() => { resetElementPositions(); resetBlockStyles(); }} style={{ paddingHorizontal: 12, paddingVertical: 6 }}>
            <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 12, color: "#888" }}>↺ 초기화</Text>
          </Pressable>
        )}
      </View>

      {/* Edit tip (when nothing selected) */}
      {!selectedId && (
        <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 12, color: "#888", textAlign: "center", paddingBottom: 10 }}>
          텍스트를 탭해서 편집 · 드래그해서 이동
        </Text>
      )}

      <ScrollView showsVerticalScrollIndicator={false} scrollEnabled={!selectedId}>
        {/* Card canvas */}
        <View style={{ alignItems: "center", paddingVertical: 16 }}>
          <ViewShot ref={viewShotRef} options={{ format: "png", quality: 1.0 }}>
            <CardCanvas
              draft={draft}
              selectedId={selectedId}
              onSelect={handleSelectBlock}
              onPositionChange={handlePositionChange}
            />
          </ViewShot>
        </View>

        {/* Public toggle + action buttons (only when nothing selected) */}
        {!selectedId && (
          <>
            <View style={{ paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
              <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 14, color: TEXT_SCREEN }}>공개 설정</Text>
              <Pressable
                onPress={() => updateDraft({ isPublic: !draft.isPublic })}
                style={{ paddingHorizontal: 16, paddingVertical: 7, borderRadius: 999, borderWidth: 1.5, borderColor: draft.isPublic ? ACCENT : "#e0e0e0", backgroundColor: draft.isPublic ? `${ACCENT}12` : "transparent" }}
              >
                <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 13, color: ACCENT }}>
                  {draft.isPublic ? "공개" : "비공개"}
                </Text>
              </Pressable>
            </View>

            <View style={{ paddingHorizontal: 20, gap: 12, paddingBottom: 40 }}>
              <Pressable
                onPress={handleDownload}
                disabled={downloading}
                style={{ borderWidth: 2, borderColor: ACCENT, borderRadius: 999, paddingVertical: 14, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8 }}
              >
                {downloading ? <ActivityIndicator color={ACCENT} /> : (
                  <>
                    <Text style={{ fontSize: 16 }}>⬇</Text>
                    <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 15, color: ACCENT }}>사진첩 다운로드</Text>
                  </>
                )}
              </Pressable>

              <Pressable
                onPress={handleSave}
                disabled={saving}
                style={{ backgroundColor: ACCENT, borderRadius: 999, paddingVertical: 14, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8 }}
              >
                {saving ? <ActivityIndicator color={BG_SCREEN} /> : (
                  <>
                    <Text style={{ fontSize: 16 }}>🍷</Text>
                    <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 15, color: BG_SCREEN }}>저장하기</Text>
                  </>
                )}
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>

      {/* Block toolbar (slides in from bottom when selected) */}
      {selectedId && currentBlockStyle !== null && (
        <BlockToolbar
          blockId={selectedId}
          blockStyle={currentBlockStyle}
          onUpdate={handleBlockStyleUpdate}
          onDeselect={() => setSelectedId(null)}
        />
      )}
    </SafeAreaView>
  );
}
