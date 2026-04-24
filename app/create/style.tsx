import {
  View, Text, Pressable, SafeAreaView, ScrollView,
  FlatList, Dimensions,
} from "react-native";
import { useRef } from "react";
import { useRouter } from "expo-router";
import { useTastingStore } from "../../stores/tastingStore";
import { STYLE_CONFIGS } from "../../constants/styleConfigs";
import { StyleType, FontKey, TextAlign, FONT_MAP, BG_PALETTE, TEXT_PALETTE } from "../../constants/types";
import Svg, { Circle, Rect, Defs, Pattern } from "react-native-svg";

const BG = "#ffffff";
const ACCENT = "#8b2635";
const TEXT = "#111111";

const chipStyle = (selected: boolean) => ({
  flex: 1 as const,
  paddingVertical: 10,
  borderRadius: 12,
  alignItems: "center" as const,
  borderWidth: selected ? 2 : 1.5,
  borderColor: selected ? ACCENT : `${ACCENT}44`,
  backgroundColor: selected ? `${ACCENT}12` : "rgba(255,255,255,0.5)",
});

const { width } = Dimensions.get("window");
const CARD_W = width - 64;   // large card
const CARD_H = CARD_W * 1.3;

const FONT_OPTIONS: { id: FontKey; label: string; sample: string }[] = [
  { id: "serif",       label: "Serif",   sample: "PlayfairDisplay_700Bold" },
  { id: "sans",        label: "Sans",    sample: "Inter_600SemiBold" },
  { id: "display",     label: "Display", sample: "SpaceGrotesk_700Bold" },
  { id: "handwritten", label: "손글씨",  sample: "Caveat_700Bold" },
];

function LargeCardPreview({
  config, wineName, rating, customBg, customFont,
}: {
  config: typeof STYLE_CONFIGS[0];
  wineName: string;
  rating: number;
  customBg?: string;
  customFont?: FontKey;
}) {
  const bg = customBg ?? config.colors.bg;
  const fonts = customFont ? FONT_MAP[customFont] : config.font;
  const stars = "★".repeat(Math.floor(rating)) + (rating % 1 ? "½" : "");

  return (
    <View style={{ width: CARD_W, height: CARD_H, borderRadius: 20, overflow: "hidden", backgroundColor: bg }}>
      {/* Inner layout */}
      <View style={{ flex: 1, padding: 24, justifyContent: "space-between" }}>
        {/* Top */}
        <View>
          <Text style={{ color: config.colors.accent, fontSize: 9, letterSpacing: 3, fontFamily: fonts.body, marginBottom: 10 }}>
            {config.id.replace(/_/g, " ")}
          </Text>
          <Text style={{ color: config.colors.text, fontSize: 26, fontFamily: fonts.heading, lineHeight: 32 }} numberOfLines={2}>
            {wineName || "WINE NAME"}
          </Text>
        </View>

        {/* Mid */}
        <View>
          <Text style={{ color: config.colors.accent, fontSize: 22, letterSpacing: 3, marginBottom: 10 }}>{stars}</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {["berry", "oak", "spice"].map((k) => (
              <View key={k} style={{ borderWidth: 1, borderColor: config.colors.border ?? config.colors.muted, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                <Text style={{ color: config.colors.muted, fontSize: 11, fontFamily: fonts.body }}>{k}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Bottom */}
        <View>
          <Text style={{ color: config.colors.muted, fontSize: 12, fontFamily: fonts.body, fontStyle: "italic", marginBottom: 12 }}>
            "기억할 만한 한 잔"
          </Text>
          <View style={{ height: 1, backgroundColor: config.colors.border ?? `${config.colors.muted}44` }} />
        </View>
      </View>
    </View>
  );
}

export default function StyleScreen() {
  const router = useRouter();
  const {
    draft, setStyleType,
    setCustomBg, setCustomFont, setCustomFontScale, setCustomTextAlign,
    setCustomTextColor, setCustomBold, setCustomItalic,
  } = useTastingStore();
  const flatRef = useRef<FlatList>(null);

  const selected = draft.styleType ?? "CLASSIC_BLACK";
  const selectedIdx = STYLE_CONFIGS.findIndex((c) => c.id === selected);

  const stepCount = draft.tastingMode === "QUICK" ? 5 : 6;
  const stepCurrent = draft.tastingMode === "QUICK" ? 4 : 5;

  function handleSelectStyle(id: StyleType, index: number) {
    setStyleType(id);
    // Reset custom bg if changing style so the new style's palette shows
    setCustomBg(undefined);
    flatRef.current?.scrollToIndex({ index, animated: true });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      {/* Dot texture */}
      <View style={{ position: "absolute", inset: 0 }} pointerEvents="none">
        <Svg width="100%" height="100%" style={{ opacity: 0.08 }}>
          <Defs>
            <Pattern id="dotsStyle" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
              <Circle cx="2" cy="2" r="1" fill={ACCENT} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#dotsStyle)" />
        </Svg>
      </View>

      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 14, flexDirection: "row", alignItems: "center" }}>
        <Pressable onPress={() => router.back()} style={{ paddingRight: 12, paddingVertical: 6 }}>
          <Text style={{ color: ACCENT, fontSize: 22 }}>←</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 11, color: "#888888", letterSpacing: 2 }}>
            {stepCurrent} / {stepCount}
          </Text>
          <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 24, color: TEXT }}>카드 스타일</Text>
        </View>
      </View>

      {/* Progress */}
      <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: 20, marginTop: 8, marginBottom: 14 }}>
        {Array.from({ length: stepCount }).map((_, i) => (
          <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < stepCurrent ? ACCENT : `${ACCENT}22` }} />
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* ── Style carousel ── */}
        <FlatList
          ref={flatRef}
          data={STYLE_CONFIGS}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 32, gap: 16 }}
          snapToInterval={CARD_W + 16}
          decelerationRate="fast"
          keyExtractor={(c) => c.id}
          initialScrollIndex={Math.max(0, selectedIdx)}
          getItemLayout={(_, i) => ({ length: CARD_W + 16, offset: (CARD_W + 16) * i, index: i })}
          renderItem={({ item, index }) => {
            const isSel = selected === item.id;
            return (
              <Pressable onPress={() => handleSelectStyle(item.id as StyleType, index)}>
                <View style={{ alignItems: "center", gap: 10 }}>
                  <View style={{
                    borderRadius: 22, overflow: "hidden",
                    borderWidth: isSel ? 3 : 1.5,
                    borderColor: isSel ? ACCENT : `${ACCENT}33`,
                  }}>
                    <LargeCardPreview
                      config={item}
                      wineName={draft.wineName ?? ""}
                      rating={draft.rating ?? 4}
                      customBg={draft.customBgColor}
                      customFont={draft.customFontKey}
                    />
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 13, color: isSel ? ACCENT : TEXT }}>
                      {item.name}
                    </Text>
                    {isSel && <Text style={{ color: ACCENT, fontSize: 12 }}>✓</Text>}
                  </View>
                </View>
              </Pressable>
            );
          }}
          style={{ marginBottom: 6 }}
        />

        {/* Style dots indicator */}
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, marginBottom: 24 }}>
          {STYLE_CONFIGS.map((c) => (
            <View key={c.id} style={{ width: selected === c.id ? 16 : 6, height: 6, borderRadius: 3, backgroundColor: selected === c.id ? ACCENT : `${ACCENT}33` }} />
          ))}
        </View>

        {/* ── Background color ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 10 }}>
            배경 색상
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {/* 'auto' = use style default */}
            <Pressable
              onPress={() => setCustomBg(undefined)}
              style={{
                width: 36, height: 36, borderRadius: 18,
                borderWidth: draft.customBgColor === undefined ? 3 : 1.5,
                borderColor: ACCENT,
                backgroundColor: BG,
                alignItems: "center", justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 14 }}>↺</Text>
            </Pressable>
            {BG_PALETTE.map((color) => {
              const sel = draft.customBgColor === color;
              return (
                <Pressable
                  key={color}
                  onPress={() => setCustomBg(color)}
                  style={{
                    width: 36, height: 36, borderRadius: 18,
                    backgroundColor: color,
                    borderWidth: sel ? 3 : 1.5,
                    borderColor: sel ? ACCENT : `${ACCENT}44`,
                  }}
                />
              );
            })}
          </View>
          {draft.customBgColor !== undefined && (
            <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 11, color: "#888888", marginTop: 6 }}>
              커스텀 색상 적용 중 · ↺ 눌러서 스타일 기본값으로
            </Text>
          )}
        </View>

        {/* ── Font family ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 10 }}>
            폰트
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable onPress={() => setCustomFont(undefined)} style={chipStyle(draft.customFontKey === undefined)}>
              <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT }}>기본</Text>
            </Pressable>
            {FONT_OPTIONS.map((f) => {
              const sel = draft.customFontKey === f.id;
              return (
                <Pressable key={f.id} onPress={() => setCustomFont(f.id as FontKey)} style={chipStyle(sel)}>
                  <Text style={{ fontFamily: f.sample, fontSize: 13, color: sel ? ACCENT : TEXT }}>{f.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ── Font size ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 10 }}>
            폰트 크기
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {([
              { label: "XS", value: 0.7 },
              { label: "S",  value: 0.85 },
              { label: "M",  value: 1.0 },
              { label: "L",  value: 1.2 },
              { label: "XL", value: 1.4 },
            ] as const).map((sz) => {
              const sel = (draft.customFontScale ?? 1.0) === sz.value;
              return (
                <Pressable key={sz.label} onPress={() => setCustomFontScale(sz.value)} style={[chipStyle(sel), { flex: 1 }]}>
                  <Text style={{ fontSize: 10 + sz.value * 4, fontFamily: "NotoSansKR_500Medium", color: sel ? ACCENT : TEXT }}>
                    {sz.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ── Text align ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 10 }}>
            텍스트 정렬
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {([
              { id: "left",   icon: "⬅  왼쪽" },
              { id: "center", icon: "⬛ 가운데" },
              { id: "right",  icon: "오른쪽  ➡" },
            ] as { id: TextAlign; icon: string }[]).map((a) => {
              const sel = (draft.customTextAlign ?? "left") === a.id;
              return (
                <Pressable key={a.id} onPress={() => setCustomTextAlign(a.id)} style={[chipStyle(sel), { flex: 1 }]}>
                  <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 11, color: sel ? ACCENT : TEXT, textAlign: "center" }}>
                    {a.icon}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ── 텍스트 색상 ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 10 }}>
            텍스트 색상
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 8 }}>
            {/* 기본(auto) */}
            <Pressable
              onPress={() => setCustomTextColor(undefined)}
              style={{
                width: 36, height: 36, borderRadius: 18,
                borderWidth: draft.customTextColor === undefined ? 3 : 1.5,
                borderColor: ACCENT,
                backgroundColor: BG,
                alignItems: "center", justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 14, color: ACCENT }}>↺</Text>
            </Pressable>
            {TEXT_PALETTE.map((color) => {
              const sel = draft.customTextColor === color;
              return (
                <Pressable
                  key={color}
                  onPress={() => setCustomTextColor(color)}
                  style={{
                    width: 36, height: 36, borderRadius: 18,
                    backgroundColor: color,
                    borderWidth: sel ? 3 : 1.5,
                    borderColor: sel ? ACCENT : "#e0e0e0",
                  }}
                />
              );
            })}
          </View>
          {draft.customTextColor !== undefined && (
            <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 11, color: "#888888" }}>
              커스텀 색상 적용 중 · ↺ 로 기본값 복원
            </Text>
          )}
        </View>

        {/* ── 텍스트 스타일 (B / I) ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 28 }}>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 10 }}>
            텍스트 스타일
          </Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {/* Bold */}
            <Pressable
              onPress={() => setCustomBold(!(draft.customBold ?? false))}
              style={{
                width: 52, height: 52, borderRadius: 12,
                alignItems: "center", justifyContent: "center",
                borderWidth: draft.customBold ? 2.5 : 1.5,
                borderColor: draft.customBold ? ACCENT : "#e0e0e0",
                backgroundColor: draft.customBold ? `${ACCENT}12` : "rgba(255,255,255,0.8)",
              }}
            >
              <Text style={{ fontSize: 22, fontWeight: "700", color: draft.customBold ? ACCENT : "#555555" }}>B</Text>
            </Pressable>

            {/* Italic */}
            <Pressable
              onPress={() => setCustomItalic(!(draft.customItalic ?? false))}
              style={{
                width: 52, height: 52, borderRadius: 12,
                alignItems: "center", justifyContent: "center",
                borderWidth: draft.customItalic ? 2.5 : 1.5,
                borderColor: draft.customItalic ? ACCENT : "#e0e0e0",
                backgroundColor: draft.customItalic ? `${ACCENT}12` : "rgba(255,255,255,0.8)",
              }}
            >
              <Text style={{ fontSize: 22, fontStyle: "italic", fontWeight: "700", color: draft.customItalic ? ACCENT : "#555555" }}>I</Text>
            </Pressable>

            {/* Preview */}
            <View style={{ flex: 1, borderRadius: 12, borderWidth: 1.5, borderColor: "#e0e0e0", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.8)" }}>
              <Text style={{
                fontSize: 16,
                color: draft.customTextColor ?? "#111111",
                fontWeight: draft.customBold ? "700" : "400",
                fontStyle: draft.customItalic ? "italic" : "normal",
                fontFamily: draft.customFontKey ? FONT_MAP[draft.customFontKey].heading : "PlayfairDisplay_700Bold",
              }}>
                {draft.wineName?.slice(0, 12) || "미리보기"}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Fixed bottom button */}
      <View style={{ paddingHorizontal: 24, paddingBottom: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: `${ACCENT}22`, backgroundColor: `${BG}f0` }}>
        <Pressable
          onPress={() => router.push("/create/preview")}
          style={{ backgroundColor: ACCENT, borderRadius: 999, paddingVertical: 14, alignItems: "center" }}
        >
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 15, color: BG }}>
            미리보기 →
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
