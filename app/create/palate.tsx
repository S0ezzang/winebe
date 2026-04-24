import { View, Text, Pressable, SafeAreaView, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useTastingStore } from "../../stores/tastingStore";
import { Sweetness, AcidityLevel, BodyLevel, TanninLevel, BubbleLevel } from "../../constants/types";
import { FLAVOR_OPTIONS } from "../../constants/aromaData";
import Svg, { Circle, Rect, Defs, Pattern } from "react-native-svg";

const BG = "#ffffff";
const ACCENT = "#8b2635";
const TEXT = "#111111";

type RadioOption<T> = { label: string; value: T };

const SWEETNESS_OPTS: RadioOption<Sweetness>[] = [
  { label: "Bone Dry", value: "BONE_DRY" },
  { label: "Dry", value: "DRY" },
  { label: "Off-Dry", value: "OFF_DRY" },
  { label: "Medium", value: "MEDIUM" },
  { label: "Sweet", value: "SWEET" },
];
const ACIDITY_OPTS: RadioOption<AcidityLevel>[] = [
  { label: "Low", value: "LOW" },
  { label: "Medium", value: "MEDIUM" },
  { label: "High", value: "HIGH" },
];
const BODY_OPTS: RadioOption<BodyLevel>[] = [
  { label: "Light", value: "LIGHT" },
  { label: "Medium", value: "MEDIUM" },
  { label: "Full", value: "FULL" },
];
const TANNIN_OPTS: RadioOption<TanninLevel>[] = [
  { label: "Low", value: "LOW" },
  { label: "Medium", value: "MEDIUM" },
  { label: "High", value: "HIGH" },
];
const BUBBLE_OPTS: RadioOption<BubbleLevel>[] = [
  { label: "Fine", value: "FINE" },
  { label: "Medium", value: "MEDIUM" },
  { label: "Coarse", value: "COARSE" },
];

function RadioGroup<T extends string>({
  label,
  options,
  value,
  onSelect,
}: {
  label: string;
  options: RadioOption<T>[];
  value?: T;
  onSelect: (v: T) => void;
}) {
  return (
    <View
      style={{
        marginBottom: 16,
        backgroundColor: "rgba(255,255,255,0.5)",
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: value ? "#aaaaaa" : `${ACCENT}22`,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderBottomWidth: 1,
          borderBottomColor: `${ACCENT}18`,
          backgroundColor: value ? `${ACCENT}08` : "transparent",
        }}
      >
        <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2 }}>
          {label}
        </Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 12 }}>
        {options.map((o) => {
          const sel = value === o.value;
          return (
            <Pressable
              key={o.value}
              onPress={() => onSelect(o.value)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 999,
                borderWidth: 1.5,
                borderColor: sel ? ACCENT : `${ACCENT}44`,
                backgroundColor: sel ? `${ACCENT}18` : "rgba(255,255,255,0.7)",
              }}
            >
              <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 13, color: sel ? ACCENT : TEXT }}>
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function PalateScreen() {
  const router = useRouter();
  const { draft, updateDraft } = useTastingStore();
  const palate = draft.palate ?? { flavor: [] };
  const isRed = draft.wineType === "RED";
  const isSparkling = draft.wineType === "SPARKLING";

  function updatePalate(update: Partial<typeof palate>) {
    updateDraft({ palate: { ...palate, ...update } });
  }

  function toggleFlavor(flavor: string) {
    const curr = palate.flavor ?? [];
    const next = curr.includes(flavor)
      ? curr.filter((f) => f !== flavor)
      : [...curr, flavor];
    updatePalate({ flavor: next });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      {/* Dot texture */}
      <View style={{ position: "absolute", inset: 0 }} pointerEvents="none">
        <Svg width="100%" height="100%" style={{ opacity: 0.1 }}>
          <Defs>
            <Pattern id="dotsPal" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
              <Circle cx="2" cy="2" r="1" fill={ACCENT} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#dotsPal)" />
        </Svg>
      </View>

      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4, flexDirection: "row", alignItems: "center" }}>
        <Pressable onPress={() => router.back()} style={{ paddingRight: 12, paddingVertical: 6 }}>
          <Text style={{ color: ACCENT, fontSize: 22 }}>←</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 11, color: "#888888", letterSpacing: 2 }}>5 / 6</Text>
          <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 24, color: TEXT }}>팔레트</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: 20, marginBottom: 12 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < 5 ? ACCENT : `${ACCENT}22` }} />
        ))}
      </View>

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        <RadioGroup label="SWEETNESS" options={SWEETNESS_OPTS} value={palate.sweetness} onSelect={(v) => updatePalate({ sweetness: v })} />
        <RadioGroup label="ACIDITY"   options={ACIDITY_OPTS}   value={palate.acidity}   onSelect={(v) => updatePalate({ acidity: v })} />
        <RadioGroup label="BODY"      options={BODY_OPTS}       value={palate.body}       onSelect={(v) => updatePalate({ body: v })} />
        {isRed      && <RadioGroup label="TANNIN" options={TANNIN_OPTS} value={palate.tannin} onSelect={(v) => updatePalate({ tannin: v })} />}
        {isSparkling && <RadioGroup label="BUBBLE" options={BUBBLE_OPTS} value={palate.bubble} onSelect={(v) => updatePalate({ bubble: v })} />}

        {/* Flavor */}
        <View
          style={{
            marginBottom: 16,
            backgroundColor: "rgba(255,255,255,0.5)",
            borderRadius: 16,
            borderWidth: 1.5,
            borderColor: palate.flavor.length > 0 ? "#aaaaaa" : `${ACCENT}22`,
            overflow: "hidden",
          }}
        >
          <View style={{ paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: `${ACCENT}18`, backgroundColor: palate.flavor.length > 0 ? `${ACCENT}08` : "transparent" }}>
            <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2 }}>FLAVOR</Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 12 }}>
            {FLAVOR_OPTIONS.map((f) => {
              const sel = palate.flavor.includes(f);
              return (
                <Pressable
                  key={f}
                  onPress={() => toggleFlavor(f)}
                  style={{
                    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999,
                    borderWidth: 1.5,
                    borderColor: sel ? ACCENT : `${ACCENT}44`,
                    backgroundColor: sel ? `${ACCENT}18` : "rgba(255,255,255,0.7)",
                  }}
                >
                  <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 13, color: sel ? ACCENT : TEXT }}>
                    {f}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          onPress={() => router.push("/create/style")}
          style={{ borderWidth: 2, borderColor: ACCENT, borderRadius: 999, paddingVertical: 14, alignItems: "center", marginTop: 4 }}
        >
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 15, color: ACCENT }}>
            스타일 선택 →
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
