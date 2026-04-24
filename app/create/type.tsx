import { View, Text, Pressable, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";
import { useTastingStore } from "../../stores/tastingStore";
import { WineType } from "../../constants/types";
import Svg, { Circle, Rect, Defs, Pattern } from "react-native-svg";

const BG = "#ffffff";
const ACCENT = "#8b2635";
const TEXT = "#111111";

const WINE_TYPES: { id: WineType; label: string; emoji: string; desc: string }[] = [
  { id: "RED",      label: "Red",      emoji: "🍷", desc: "Cabernet, Pinot Noir…" },
  { id: "WHITE",    label: "White",    emoji: "🥂", desc: "Chardonnay, Riesling…" },
  { id: "SPARKLING",label: "Sparkling",emoji: "✨", desc: "Champagne, Prosecco…" },
  { id: "ROSE",     label: "Rosé",     emoji: "🌹", desc: "Provence, White Zin…" },
  { id: "DESSERT",  label: "Dessert",  emoji: "🍯", desc: "Sauternes, Port…" },
];

export default function TypeScreen() {
  const router = useRouter();
  const { draft, setWineType } = useTastingStore();

  function handleSelect(type: WineType) {
    setWineType(type);
    router.push("/create/mode");
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      {/* Dot texture */}
      <View style={{ position: "absolute", inset: 0 }} pointerEvents="none">
        <Svg width="100%" height="100%" style={{ opacity: 0.1 }}>
          <Defs>
            <Pattern id="dotsT" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
              <Circle cx="2" cy="2" r="1" fill={ACCENT} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#dotsT)" />
        </Svg>
      </View>

      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 4 }}>
        <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 11, color: "#888888", letterSpacing: 2, marginBottom: 4 }}>
          STEP 1 / 6
        </Text>
        <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 30, color: TEXT, lineHeight: 36 }}>
          어떤 와인인가요?
        </Text>
      </View>

      {/* Progress bar */}
      <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: 20, marginTop: 12, marginBottom: 20 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i === 0 ? ACCENT : `${ACCENT}22` }} />
        ))}
      </View>

      <View style={{ flex: 1, paddingHorizontal: 20, gap: 10 }}>
        {WINE_TYPES.map((w) => {
          const sel = draft.wineType === w.id;
          return (
            <Pressable
              key={w.id}
              onPress={() => handleSelect(w.id)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                padding: 16,
                borderRadius: 16,
                borderWidth: sel ? 2 : 1.5,
                borderColor: sel ? ACCENT : `${ACCENT}44`,
                backgroundColor: sel ? `${ACCENT}12` : "rgba(255,255,255,0.5)",
              }}
            >
              <Text style={{ fontSize: 26, marginRight: 14 }}>{w.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 16, color: TEXT }}>{w.label}</Text>
                <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 12, color: "#888888" }}>{w.desc}</Text>
              </View>
              {sel && <Text style={{ color: ACCENT, fontSize: 18 }}>✓</Text>}
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
