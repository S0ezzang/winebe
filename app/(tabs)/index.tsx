import {
  View, Text, Pressable,
  Animated, Platform, UIManager, Image, TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "expo-router";
import Svg, { Circle, Rect, Defs, Pattern } from "react-native-svg";
import { useTastingStore } from "../../stores/tastingStore";
import { WineType } from "../../constants/types";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const BG = "#ffffff";
const ACCENT = "#8b2635";
const TEXT = "#111111";

function DotTexture() {
  return (
    <View style={{ position: "absolute", inset: 0 }} pointerEvents="none">
      <Svg width="100%" height="100%" style={{ opacity: 0.06 }}>
        <Defs>
          <Pattern id="dotsHome" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
            <Circle cx="2" cy="2" r="1" fill={ACCENT} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#dotsHome)" />
      </Svg>
    </View>
  );
}

function FloatingView({ children }: { children: React.ReactNode }) {
  const ty = useRef(new Animated.Value(0)).current;
  const ro = useRef(new Animated.Value(-0.5)).current;
  useEffect(() => {
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(ty, { toValue: -10, duration: 1800, useNativeDriver: true }),
          Animated.timing(ty, { toValue: 0,   duration: 1800, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(ro, { toValue: 0.5,  duration: 1800, useNativeDriver: true }),
          Animated.timing(ro, { toValue: -0.5, duration: 1800, useNativeDriver: true }),
        ]),
      ])
    ).start();
  }, []);
  const rotateDeg = ro.interpolate({ inputRange: [-1, 1], outputRange: ["-1deg", "1deg"] });
  return (
    <Animated.View style={{ transform: [{ translateY: ty }, { rotate: rotateDeg }] }}>
      {children}
    </Animated.View>
  );
}

function SparkDot({ leftPct, topPct, r, delay }: { leftPct: number; topPct: number; r: number; delay: number }) {
  const anim = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1,   duration: 1050, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.3, duration: 1050, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View style={{
      position: "absolute",
      left: `${leftPct}%` as unknown as number,
      top: `${topPct}%` as unknown as number,
      opacity: anim,
      transform: [{ scale: anim }],
    }}>
      <View style={{ width: r * 2, height: r * 2, borderRadius: r, backgroundColor: ACCENT, opacity: 0.4 }} />
    </Animated.View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { updateDraft, setWineType } = useTastingStore();

  const [addOpen, setAddOpen]           = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [wineName, setWineName]         = useState("");
  const addHeight = useRef(new Animated.Value(0)).current;

  const TYPE_MAP: Record<string, WineType> = {
    레드: "RED", 화이트: "WHITE", 스파클링: "SPARKLING", 로제: "ROSE",
  };
  const WINE_TYPES = ["레드", "화이트", "스파클링", "로제"];

  function toggleAdd() {
    const next = !addOpen;
    setAddOpen(next);
    Animated.timing(addHeight, { toValue: next ? 130 : 0, duration: 350, useNativeDriver: false }).start();
  }

  function handleQuickRecord() {
    if (wineName.trim()) updateDraft({ wineName: wineName.trim() });
    if (selectedType) setWineType(TYPE_MAP[selectedType]);
    router.push(selectedType ? "/create/mode" : "/create/type");
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      <DotTexture />

      {/* Header */}
      <View style={{ alignItems: "center", paddingTop: 10, paddingBottom: 6, zIndex: 2 }}>
        <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 32, color: ACCENT, letterSpacing: 0.5 }}>
          Wine-Be
        </Text>
      </View>

      {/* Illustration */}
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", position: "relative", zIndex: 1 }}>
        <SparkDot leftPct={18} topPct={28} r={5} delay={0} />
        <SparkDot leftPct={82} topPct={22} r={4} delay={700} />
        <SparkDot leftPct={75} topPct={72} r={6} delay={1400} />
        <SparkDot leftPct={22} topPct={68} r={4} delay={350} />

        <FloatingView>
          <Image
            // eslint-disable-next-line @typescript-eslint/no-require-imports
            source={require("../../assets/wine-illustration.png")}
            style={{ width: 220, height: 220, borderRadius: 12 }}
            resizeMode="contain"
          />
        </FloatingView>
      </View>

      {/* Tagline */}
      <Text style={{
        textAlign: "center",
        fontFamily: "NotoSansKR_300Light",
        fontSize: 13,
        color: "#888888",
        letterSpacing: 1.5,
        paddingBottom: 8,
        zIndex: 2,
      }}>
        기억할 만한 한 잔
      </Text>

      {/* CTA button + quick-add */}
      <View style={{ paddingHorizontal: 32, paddingBottom: 12, zIndex: 2 }}>
        <Pressable
          onPress={toggleAdd}
          style={{
            width: "100%",
            borderWidth: 2,
            borderColor: ACCENT,
            borderRadius: 999,
            paddingVertical: 15,
            backgroundColor: addOpen ? ACCENT : "transparent",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            shadowColor: ACCENT,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: addOpen ? 0.33 : 0,
            shadowRadius: 12,
            elevation: addOpen ? 6 : 0,
          }}
        >
          <Text style={{ fontSize: 20, lineHeight: 22, color: addOpen ? BG : ACCENT }}>+</Text>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 15, color: addOpen ? BG : ACCENT }}>
            테이스팅 기록
          </Text>
        </Pressable>

        <Animated.View style={{ overflow: "hidden", maxHeight: addHeight, marginTop: addOpen ? 8 : 0 }}>
          <View style={{
            backgroundColor: "rgba(255,255,255,0.95)",
            borderWidth: 1.5,
            borderColor: "#e0e0e0",
            borderRadius: 16,
            padding: 12,
            gap: 10,
          }}>
            <TextInput
              placeholder="와인 이름을 입력하세요"
              placeholderTextColor={"#aaaaaa"}
              value={wineName}
              onChangeText={setWineName}
              style={{
                borderWidth: 1.5,
                borderColor: "#e0e0e0",
                borderRadius: 10,
                paddingHorizontal: 14,
                paddingVertical: 9,
                fontFamily: "NotoSansKR_400Regular",
                fontSize: 13,
                color: TEXT,
              }}
            />
            <View style={{ flexDirection: "row", gap: 7 }}>
              {WINE_TYPES.map((type) => (
                <Pressable
                  key={type}
                  onPress={() => setSelectedType(type === selectedType ? null : type)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 10,
                    borderWidth: 1.5,
                    borderColor: selectedType === type ? ACCENT : "#e0e0e0",
                    backgroundColor: selectedType === type ? `${ACCENT}12` : "transparent",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 11, color: selectedType === type ? ACCENT : "#888888" }}>
                    {type}
                  </Text>
                </Pressable>
              ))}
            </View>
            {(wineName.trim() || selectedType) && (
              <Pressable
                onPress={handleQuickRecord}
                style={{ backgroundColor: ACCENT, borderRadius: 10, paddingVertical: 13, alignItems: "center" }}
              >
                <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 13, color: BG }}>
                  자세히 기록하기 →
                </Text>
              </Pressable>
            )}
          </View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
