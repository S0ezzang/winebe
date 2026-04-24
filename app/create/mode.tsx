import { View, Text, Pressable, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";
import { useTastingStore } from "../../stores/tastingStore";
import { TastingMode } from "../../constants/types";
import Svg, { Circle, Rect, Defs, Pattern } from "react-native-svg";

const BG = "#ffffff";
const ACCENT = "#8b2635";
const TEXT = "#111111";

const MODES = [
  {
    id: "QUICK" as TastingMode,
    label: "Quick",
    time: "30초",
    subtitle: "시음회 현장 최적화",
    features: ["와인 이름 + 빈티지", "별점", "한줄 코멘트"],
  },
  {
    id: "DEEP" as TastingMode,
    label: "Deep",
    time: "3~5분",
    subtitle: "전문가 심층 기록",
    features: ["기본 정보 전체", "아로마 5그룹 태그", "팔레트 + 스트럭처", "피니시 + 페어링"],
  },
];

export default function ModeScreen() {
  const router = useRouter();
  const { draft, setMode } = useTastingStore();

  function handleSelect(mode: TastingMode) {
    setMode(mode);
    router.push("/create/basic");
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      {/* Dot texture */}
      <View style={{ position: "absolute", inset: 0 }} pointerEvents="none">
        <Svg width="100%" height="100%" style={{ opacity: 0.1 }}>
          <Defs>
            <Pattern id="dotsM" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
              <Circle cx="2" cy="2" r="1" fill={ACCENT} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#dotsM)" />
        </Svg>
      </View>

      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 4 }}>
        <Pressable onPress={() => router.back()} style={{ marginBottom: 8 }}>
          <Text style={{ color: ACCENT, fontSize: 22 }}>←</Text>
        </Pressable>
        <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 11, color: "#888888", letterSpacing: 2, marginBottom: 4 }}>
          STEP 2 / 6
        </Text>
        <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 30, color: TEXT }}>기록 모드</Text>
      </View>

      {/* Progress bar */}
      <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: 20, marginTop: 12, marginBottom: 24 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < 2 ? ACCENT : `${ACCENT}22` }} />
        ))}
      </View>

      <View style={{ flex: 1, paddingHorizontal: 20, gap: 14 }}>
        {MODES.map((m) => {
          const sel = draft.tastingMode === m.id;
          return (
            <Pressable
              key={m.id}
              onPress={() => handleSelect(m.id)}
              style={{
                padding: 20,
                borderRadius: 20,
                borderWidth: sel ? 2 : 1.5,
                borderColor: sel ? ACCENT : `${ACCENT}44`,
                backgroundColor: sel ? `${ACCENT}12` : "rgba(255,255,255,0.5)",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 24, color: TEXT }}>{m.label}</Text>
                <View style={{ borderWidth: 1, borderColor: "#666666", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
                  <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 11, color: ACCENT }}>약 {m.time}</Text>
                </View>
              </View>
              <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 13, color: "#999999", marginBottom: 10 }}>{m.subtitle}</Text>
              {m.features.map((f) => (
                <Text key={f} style={{ fontFamily: "NotoSansKR_300Light", fontSize: 13, color: TEXT, opacity: 0.7, marginBottom: 3 }}>
                  · {f}
                </Text>
              ))}
            </Pressable>
          );
        })}

        <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 12, color: "#777777", textAlign: "center", marginTop: 4 }}>
          Quick으로 시작 후 나중에 Deep 정보 추가 가능
        </Text>
      </View>
    </SafeAreaView>
  );
}
