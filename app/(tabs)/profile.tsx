import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useCallback } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import Svg, { Circle, Rect, Defs, Pattern } from "react-native-svg";
import { loadAllTastings, SavedTasting } from "../../lib/storage";

const BG = "#ffffff";
const ACCENT = "#8b2635";
const TEXT = "#111111";
const MUTED = "#444444";

function DotTexture() {
  return (
    <View style={{ position: "absolute", inset: 0 }} pointerEvents="none">
      <Svg width="100%" height="100%" style={{ opacity: 0.12 }}>
        <Defs>
          <Pattern id="dots3" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
            <Circle cx="2" cy="2" r="1" fill={ACCENT} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#dots3)" />
      </Svg>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        minHeight: 44,
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: `${ACCENT}20`,
      }}
    >
      <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 15, color: TEXT }}>{label}</Text>
      <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 15, color: MUTED }}>{value}</Text>
    </View>
  );
}

function Tag({ label }: { label: string }) {
  return (
    <View
      style={{
        borderWidth: 0.5,
        borderColor: `${ACCENT}55`,
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 8,
        backgroundColor: `${ACCENT}08`,
      }}
    >
      <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 13, color: ACCENT }}>{label}</Text>
    </View>
  );
}

function computeProfile(tastings: SavedTasting[]) {
  if (tastings.length === 0) return null;

  const avgRating = tastings.reduce((s, t) => s + (t.rating ?? 0), 0) / tastings.length;

  // 선호 타입
  const typeCounts: Record<string, number> = {};
  for (const t of tastings) {
    const k = t.wineType ?? "RED";
    typeCounts[k] = (typeCounts[k] ?? 0) + 1;
  }
  const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "RED";

  // 자주 선택한 아로마
  const aromaCounts: Record<string, number> = {};
  for (const t of tastings) {
    for (const g of t.aromaGroups ?? []) {
      for (const tag of g.selected ?? []) {
        aromaCounts[tag] = (aromaCounts[tag] ?? 0) + 1;
      }
    }
  }
  const topAromas = Object.entries(aromaCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag]) => tag);

  // 선호 바디
  const bodyCounts: Record<string, number> = {};
  for (const t of tastings) {
    const b = t.palate?.body;
    if (b) bodyCounts[b] = (bodyCounts[b] ?? 0) + 1;
  }
  const topBody = Object.entries(bodyCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

  const TYPE_KR: Record<string, string> = { RED: "레드", WHITE: "화이트", SPARKLING: "스파클링", ROSE: "로제", DESSERT: "디저트" };
  const BODY_KR: Record<string, string> = { LIGHT: "라이트바디", MEDIUM: "미디엄바디", FULL: "풀바디" };

  const headline = [
    topBody ? BODY_KR[topBody] : null,
    topAromas[0] ? `${topAromas[0]} 좋아함` : null,
  ].filter(Boolean).join(" · ") || `${TYPE_KR[topType]} 애호가`;

  return { avgRating, topType, topAromas, topBody, headline, total: tastings.length };
}

export default function ProfileScreen() {
  const router = useRouter();
  const [tastings, setTastings] = useState<SavedTasting[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadAllTastings().then(setTastings);
    }, [])
  );

  const profile = computeProfile(tastings);
  const TYPE_KR: Record<string, string> = { RED: "Red", WHITE: "White", SPARKLING: "Sparkling", ROSE: "Rosé", DESSERT: "Dessert" };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      <DotTexture />

      <ScrollView style={{ flex: 1, zIndex: 2 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 }}>
          <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 34, color: ACCENT }}>
            더보기
          </Text>
        </View>

        {/* ── 시음회 섹션 ── */}
        <View style={{ marginHorizontal: 20, marginBottom: 24 }}>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 1.5, marginBottom: 12 }}>
            시음회
          </Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable
              onPress={() => router.push("/session/create")}
              style={{ flex: 1, backgroundColor: ACCENT, borderRadius: 16, paddingVertical: 20, paddingHorizontal: 16, alignItems: "center" }}
            >
              <Text style={{ fontSize: 24, marginBottom: 8 }}>🍷</Text>
              <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 14, color: "#ffffff", textAlign: "center", lineHeight: 20 }}>
                새 시음회{"\n"}만들기
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.push("/session/join")}
              style={{ flex: 1, backgroundColor: "#f7f7f7", borderRadius: 16, paddingVertical: 20, paddingHorizontal: 16, alignItems: "center", borderWidth: 0.5, borderColor: "#e0e0e0" }}
            >
              <Text style={{ fontSize: 24, marginBottom: 8 }}>🎟</Text>
              <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 14, color: TEXT, textAlign: "center", lineHeight: 20 }}>
                시음회{"\n"}참여하기
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Taste profile banner */}
        <View style={{ marginHorizontal: 20, marginBottom: 20, padding: 20, backgroundColor: "rgba(255,255,255,0.65)", borderRadius: 16, borderWidth: 0.5, borderColor: `${ACCENT}55` }}>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: "#999999", letterSpacing: 1.5, marginBottom: 6 }}>
            나의 취향 프로필
          </Text>
          {profile ? (
            <>
              <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 26, color: TEXT, marginBottom: 4 }}>
                {profile.headline}
              </Text>
              <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 13, color: MUTED, lineHeight: 20 }}>
                {TYPE_KR[profile.topType]} 와인을 가장 많이 기록했어요
                {profile.topAromas.length > 0 ? `\n${profile.topAromas.slice(0, 2).join(", ")} 아로마를 자주 선택해요` : ""}
              </Text>
            </>
          ) : (
            <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 14, color: MUTED }}>
              기록이 쌓이면 취향 분석이 나타나요 🍷
            </Text>
          )}
        </View>

        {/* Stats */}
        <View style={{ marginHorizontal: 20, marginBottom: 20, flexDirection: "row", gap: 12 }}>
          {[
            { num: String(profile?.total ?? 0),                         label: "총 기록" },
            { num: profile ? profile.avgRating.toFixed(1) : "-",        label: "평균 평점" },
            { num: profile ? (TYPE_KR[profile.topType] ?? "-") : "-",   label: "선호 타입" },
          ].map((s) => (
            <View key={s.label} style={{ flex: 1, backgroundColor: "rgba(255,255,255,0.6)", borderRadius: 16, paddingVertical: 16, paddingHorizontal: 12, alignItems: "center", borderWidth: 0.5, borderColor: `${ACCENT}33` }}>
              <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 26, color: TEXT }}>{s.num}</Text>
              <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 11, color: MUTED, marginTop: 2 }}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Top aromas */}
        <View style={{ marginHorizontal: 20, marginBottom: 20, padding: 16, backgroundColor: "rgba(255,255,255,0.6)", borderRadius: 16, borderWidth: 0.5, borderColor: `${ACCENT}33` }}>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: "#999999", letterSpacing: 1.5, marginBottom: 12 }}>
            자주 선택하는 아로마
          </Text>
          {profile && profile.topAromas.length > 0 ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {profile.topAromas.map((a) => <Tag key={a} label={a} />)}
            </View>
          ) : (
            <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 13, color: "#aaaaaa" }}>
              아로마를 선택하면 여기 나타나요
            </Text>
          )}
        </View>

        {/* Menu list */}
        <View
          style={{
            marginHorizontal: 20,
            marginBottom: 20,
            backgroundColor: "rgba(255,255,255,0.6)",
            borderRadius: 16,
            paddingHorizontal: 16,
            borderWidth: 0.5,
            borderColor: `${ACCENT}33`,
          }}
        >
          <Row label="시음회 참여" value="세션 코드 입력  ›" />
          <Row label="공개 기록 설정" value="비공개  ›" />
          <Row label="알림 설정" value="›" />
          <Row label="앱 정보" value="v1.0" />
        </View>

        <View style={{ paddingBottom: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
