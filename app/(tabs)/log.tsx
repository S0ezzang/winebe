import {
  View, Text, Pressable, FlatList, ScrollView, TextInput,
  Dimensions, Platform, Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useState, useCallback } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import Svg, { Path, Circle, Rect, Line } from "react-native-svg";
import { loadAllTastings, SavedTasting } from "../../lib/storage";
import { WineType, FONT_MAP } from "../../constants/types";
import { STYLE_CONFIGS } from "../../constants/styleConfigs";

/* ── Design tokens ── */
const BG         = "#ffffff";
const SURFACE    = "#f5f5f5";
const CARD_BORD  = "rgba(0,0,0,0.08)";
const HIGHLIGHT  = "rgba(0,0,0,0.03)";
const ACCENT     = "#8b2635";
const ACCENT_DIM = "rgba(139,38,53,0.08)";
const TEXT       = "#111111";
const T2         = "rgba(0,0,0,0.45)";
const T3         = "rgba(0,0,0,0.28)";

const TYPE_COLOR: Record<string, string> = {
  RED:      "#c0303a",
  WHITE:    "#a07810",
  SPARKLING:"#3a70a0",
  ROSE:     "#c04868",
  DESSERT:  "#906020",
};

const { width } = Dimensions.get("window");
const CARD_W = (width - 48 - 12) / 2;
const CARD_H = CARD_W * 1.35;

type FilterType = "ALL" | WineType;
const FILTERS: { id: FilterType; label: string }[] = [
  { id: "ALL",       label: "All" },
  { id: "RED",       label: "Red" },
  { id: "WHITE",     label: "White" },
  { id: "SPARKLING", label: "Sparkling" },
  { id: "ROSE",      label: "Rosé" },
];

/* ── SF Symbol-style icons (SVG) ── */
function IconSearch({ size = 18, color = T2 }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="11" cy="11" r="7" stroke={color} strokeWidth="1.8" />
      <Line x1="16.5" y1="16.5" x2="21" y2="21" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}

function IconWine({ size = 16, color = T2 }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M8 2h8l1.5 6A5.5 5.5 0 0112 19.5 5.5 5.5 0 016.5 8L8 2z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
      <Line x1="12" y1="19.5" x2="12" y2="22" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      <Line x1="9" y1="22" x2="15" y2="22" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    </Svg>
  );
}

function IconStar({ size = 14, color = ACCENT }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2l2.9 8.9H23l-7.3 5.3 2.8 8.8L12 19.8l-6.5 5.2 2.8-8.8L1 10.9h8.1z" fill={color} />
    </Svg>
  );
}

function IconCalendar({ size = 16, color = T2 }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="4" width="18" height="17" rx="3" stroke={color} strokeWidth="1.7" />
      <Path d="M8 2v4M16 2v4M3 9h18" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    </Svg>
  );
}

/* ── Glassmorphic surface ── */
function GlassCard({ children, style }: { children: React.ReactNode; style?: object }) {
  if (Platform.OS === "ios") {
    return (
      <BlurView
        intensity={18}
        tint="light"
        style={[{
          borderRadius: 16,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: CARD_BORD,
        }, style]}
      >
        {children}
      </BlurView>
    );
  }
  return (
    <View style={[{
      borderRadius: 16,
      backgroundColor: SURFACE,
      borderWidth: 1,
      borderColor: CARD_BORD,
    }, style]}>
      {children}
    </View>
  );
}

/* ── Stat pill ── */
function StatPill({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <GlassCard style={{ flex: 1, paddingVertical: 14, paddingHorizontal: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 6 }}>
        {icon}
        <Text style={{ color: T2, fontSize: 11, fontFamily: "NotoSansKR_400Regular", letterSpacing: 0.5 }}>
          {label}
        </Text>
      </View>
      <Text style={{ color: TEXT, fontSize: 22, fontFamily: "SpaceGrotesk_700Bold", letterSpacing: -0.5 }}>
        {value}
      </Text>
    </GlassCard>
  );
}

/* ── Wine mini card (dark) ── */
function MiniCard({ tasting }: { tasting: SavedTasting }) {
  const config   = STYLE_CONFIGS.find((c) => c.id === tasting.styleType) ?? STYLE_CONFIGS[0];
  const fonts    = tasting.customFontKey ? FONT_MAP[tasting.customFontKey] : config.font;
  const scale    = tasting.customFontScale ?? 1.0;
  const r        = CARD_W / 320;
  const typeColor = (tasting.wineType ? TYPE_COLOR[tasting.wineType] : undefined) ?? ACCENT;
  const keywords  = (tasting.aromaGroups ?? []).flatMap((g) => g.selected ?? []).slice(0, 2);
  const hasPhoto  = !!tasting.photoUrl;

  const ratingFull = Math.floor(tasting.rating ?? 0);

  return (
    <View style={{
      width: CARD_W, height: CARD_H,
      borderRadius: 16,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: CARD_BORD,
    }}>
      {/* Photo or light gradient background */}
      {hasPhoto ? (
        <>
          <Image source={{ uri: tasting.photoUrl }} style={{ position: "absolute", width: CARD_W, height: CARD_H }} resizeMode="cover" />
          <LinearGradient
            colors={["rgba(255,255,255,0.1)", "rgba(0,0,0,0.55)"]}
            style={{ position: "absolute", width: CARD_W, height: CARD_H }}
          />
        </>
      ) : (
        <LinearGradient
          colors={["#ffffff", "#f5f5f5"]}
          style={{ position: "absolute", width: CARD_W, height: CARD_H }}
        />
      )}

      {/* Top highlight edge */}
      <View style={{ position: "absolute", top: 0, left: 12, right: 12, height: 1, backgroundColor: HIGHLIGHT }} />

      <View style={{ flex: 1, padding: 12, justifyContent: "space-between" }}>
        {/* Top: type badge */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: typeColor }} />
          <Text style={{ color: typeColor, fontSize: 9 * r * scale, letterSpacing: 1.5, fontFamily: fonts.body }}>
            {tasting.wineType}{tasting.region ? ` · ${tasting.region}` : ""}
          </Text>
        </View>

        {/* Middle: wine name */}
        <View style={{ flex: 1, justifyContent: "center", paddingVertical: 8 }}>
          <Text style={{ color: TEXT, fontSize: 14 * r * scale, fontFamily: fonts.heading, lineHeight: 18 * r * scale }} numberOfLines={2}>
            {tasting.wineName ?? ""}
          </Text>
          {tasting.vintage ? (
            <Text style={{ color: T3, fontSize: 10 * r * scale, fontFamily: fonts.body, marginTop: 3 }}>
              {tasting.vintage}
            </Text>
          ) : null}
        </View>

        {/* Bottom: rating + aroma */}
        <View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 4 }}>
            <View style={{ flexDirection: "row", gap: 2 }}>
              {[1,2,3,4,5].map((i) => (
                <View key={i} style={{ opacity: i <= ratingFull ? 1 : 0.22 }}>
                  <IconStar size={10} color={typeColor} />
                </View>
              ))}
            </View>
            <Text style={{ color: T2, fontSize: 10 * r * scale, fontFamily: "SpaceGrotesk_400Regular" }}>
              {(tasting.rating ?? 0).toFixed(1)}
            </Text>
          </View>
          {keywords.length > 0 && (
            <Text style={{ color: T3, fontSize: 9 * r * scale, fontFamily: fonts.body }} numberOfLines={1}>
              {keywords.join("  ·  ")}
            </Text>
          )}
          {/* Bottom separator line */}
          <View style={{ height: 0.5, backgroundColor: CARD_BORD, marginTop: 6 }} />
        </View>
      </View>
    </View>
  );
}

/* ── Main dashboard ── */
export default function LogScreen() {
  const router = useRouter();
  const [tastings, setTastings]         = useState<SavedTasting[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>("ALL");
  const [searchQuery, setSearchQuery]   = useState("");

  useFocusEffect(
    useCallback(() => {
      loadAllTastings().then(setTastings);
    }, [])
  );

  const avgRating = tastings.length > 0
    ? (tastings.reduce((s, t) => s + (t.rating ?? 0), 0) / tastings.length).toFixed(1)
    : "—";

  const thisMonth = tastings.filter((t) => {
    if (!t.createdAt) return false;
    const d = new Date(t.createdAt);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const filtered = tastings.filter((t) => {
    const typeOk   = activeFilter === "ALL" || t.wineType === activeFilter;
    const searchOk = !searchQuery.trim() ||
      (t.wineName ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.region ?? "").toLowerCase().includes(searchQuery.toLowerCase());
    return typeOk && searchOk;
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }} edges={["top"]}>

      {/* Ambient tint */}
      <View style={{ position: "absolute", top: -40, left: width * 0.2, width: width * 0.6, height: 160, borderRadius: 100, backgroundColor: "rgba(139,38,53,0.05)" }} pointerEvents="none" />

      {/* ── Header ── */}
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
          <View>
            <Text style={{ color: T2, fontSize: 12, fontFamily: "NotoSansKR_400Regular", letterSpacing: 3, marginBottom: 4 }}>
              MY CELLAR
            </Text>
            <Text style={{ color: TEXT, fontSize: 32, fontFamily: "SpaceGrotesk_700Bold", letterSpacing: -1, lineHeight: 36 }}>
              로그
            </Text>
          </View>
          <Text style={{ color: T3, fontSize: 12, fontFamily: "NotoSansKR_300Light", paddingBottom: 4 }}>
            {tastings.length}개의 테이스팅
          </Text>
        </View>

        {/* Stats row */}
        {tastings.length > 0 && (
          <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
            <StatPill icon={<IconWine size={14} color={ACCENT} />} value={String(tastings.length)} label="총 시음" />
            <StatPill icon={<IconStar size={13} color={ACCENT} />} value={avgRating} label="평균 평점" />
            <StatPill icon={<IconCalendar size={14} color={ACCENT} />} value={String(thisMonth)} label="이번 달" />
          </View>
        )}
      </View>

      {/* ── Search ── */}
      <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 14, borderWidth: 1, borderColor: CARD_BORD, paddingHorizontal: 14, paddingVertical: 11 }}>
          <IconSearch size={17} color={T3} />
          <TextInput
            placeholder="와인 이름, 지역 검색..."
            placeholderTextColor={T3}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={{ flex: 1, fontFamily: "NotoSansKR_400Regular", fontSize: 14, color: TEXT, padding: 0 }}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
              <Text style={{ color: T2, fontSize: 16 }}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* ── Filter chips ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8, alignItems: "center" }}
        style={{ height: 200, marginBottom: 12 }}
      >
        {FILTERS.map((item) => {
          const active = activeFilter === item.id;
          const dotColor = item.id === "ALL" ? ACCENT : (TYPE_COLOR[item.id] ?? ACCENT);
          return (
            <Pressable
              key={item.id}
              onPress={() => setActiveFilter(item.id)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: active ? ACCENT : CARD_BORD,
                backgroundColor: active ? ACCENT_DIM : "#f5f5f5",
              }}
            >
              {item.id !== "ALL" && (
                <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: active ? dotColor : T3 }} />
              )}
              <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 12, color: active ? TEXT : T2 }}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* ── Grid ── */}
      <FlatList
        data={filtered}
        keyExtractor={(t) => t.id}
        numColumns={2}
        columnWrapperStyle={{ paddingHorizontal: 18, gap: 12 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110, paddingTop: 2 }}
        renderItem={({ item }) => (
          <Pressable style={{ marginBottom: 12 }}>
            <MiniCard tasting={item} />
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={{ alignItems: "center", paddingTop: 80, gap: 12 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: CARD_BORD, alignItems: "center", justifyContent: "center" }}>
              <IconWine size={28} color={T3} />
            </View>
            <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 14, color: T2 }}>
              {searchQuery || activeFilter !== "ALL" ? "검색 결과가 없어요" : "아직 기록이 없어요"}
            </Text>
            {!searchQuery && activeFilter === "ALL" && (
              <Pressable
                onPress={() => router.push("/create/type")}
                style={{ borderWidth: 1, borderColor: CARD_BORD, borderRadius: 999, paddingHorizontal: 20, paddingVertical: 9, backgroundColor: "rgba(255,255,255,0.05)" }}
              >
                <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 13, color: T2 }}>
                  첫 번째 기록 남기기
                </Text>
              </Pressable>
            )}
          </View>
        }
      />

      {/* ── FAB ── */}
      <View style={{ position: "absolute", bottom: 28, right: 20 }}>
        {/* Glow shadow */}
        <View style={{ position: "absolute", inset: -8, borderRadius: 36, backgroundColor: "rgba(196,73,90,0.25)" }} />
        <Pressable
          onPress={() => router.push("/create/type")}
          style={{
            width: 56, height: 56, borderRadius: 28,
            backgroundColor: ACCENT,
            alignItems: "center", justifyContent: "center",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.2)",
          }}
        >
          <Text style={{ color: "#fff", fontSize: 28, lineHeight: 32, marginTop: -2 }}>+</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
