import { View, Text, Pressable, SafeAreaView, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useTastingStore } from "../../stores/tastingStore";
import { AROMA_GROUPS } from "../../constants/aromaData";
import Svg, { Circle, Rect, Defs, Pattern } from "react-native-svg";

const BG = "#ffffff";
const ACCENT = "#8b2635";
const TEXT = "#111111";

export default function AromaScreen() {
  const router = useRouter();
  const { draft, toggleAromaTag } = useTastingStore();

  function isSelected(groupId: string, tag: string) {
    return (
      draft.aromaGroups?.find((g) => g.groupId === groupId)?.selected.includes(tag) ?? false
    );
  }

  const totalSelected = draft.aromaGroups?.reduce(
    (sum, g) => sum + g.selected.length, 0
  ) ?? 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      {/* Dot texture */}
      <View style={{ position: "absolute", inset: 0 }} pointerEvents="none">
        <Svg width="100%" height="100%" style={{ opacity: 0.1 }}>
          <Defs>
            <Pattern id="dotsA" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
              <Circle cx="2" cy="2" r="1" fill={ACCENT} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#dotsA)" />
        </Svg>
      </View>

      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4, flexDirection: "row", alignItems: "center" }}>
        <Pressable onPress={() => router.back()} style={{ paddingRight: 12, paddingVertical: 6 }}>
          <Text style={{ color: ACCENT, fontSize: 22 }}>←</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 11, color: "#888888", letterSpacing: 2 }}>
            4 / 6
          </Text>
          <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 24, color: TEXT }}>
            아로마 선택
          </Text>
        </View>
        {totalSelected > 0 && (
          <View style={{ backgroundColor: ACCENT, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 12, color: BG }}>
              {totalSelected}개 선택
            </Text>
          </View>
        )}
      </View>

      {/* Progress bar */}
      <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: 20, marginBottom: 8 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < 4 ? ACCENT : `${ACCENT}22` }} />
        ))}
      </View>

      <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 12, color: "#888888", paddingHorizontal: 20, marginBottom: 12 }}>
        느껴지는 향을 모두 선택하세요
      </Text>

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        {AROMA_GROUPS.map((group) => {
          const groupData = draft.aromaGroups?.find((g) => g.groupId === group.id);
          const selectedCount = groupData?.selected.length ?? 0;

          return (
            <View
              key={group.id}
              style={{
                marginBottom: 16,
                borderRadius: 16,
                borderWidth: 1.5,
                borderColor: selectedCount > 0 ? "#aaaaaa" : `${ACCENT}22`,
                backgroundColor: "rgba(255,255,255,0.5)",
                overflow: "hidden",
              }}
            >
              {/* Group header */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: `${ACCENT}18`,
                  backgroundColor: selectedCount > 0 ? `${ACCENT}08` : "transparent",
                }}
              >
                <Text style={{ fontSize: 20, marginRight: 10 }}>{group.emoji}</Text>
                <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 14, color: TEXT, flex: 1 }}>
                  {group.name}
                </Text>
                {selectedCount > 0 && (
                  <View style={{ backgroundColor: ACCENT, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
                    <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: BG }}>
                      {selectedCount}
                    </Text>
                  </View>
                )}
              </View>

              {/* Tags — always visible */}
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 12 }}>
                {group.tags.map((tag) => {
                  const selected = isSelected(group.id, tag);
                  return (
                    <Pressable
                      key={tag}
                      onPress={() => toggleAromaTag(group.id, tag)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 7,
                        borderRadius: 999,
                        borderWidth: 1.5,
                        borderColor: selected ? ACCENT : `${ACCENT}44`,
                        backgroundColor: selected ? `${ACCENT}18` : "rgba(255,255,255,0.7)",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "NotoSansKR_400Regular",
                          fontSize: 13,
                          color: selected ? ACCENT : TEXT,
                        }}
                      >
                        {tag}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}

        {/* Next button */}
        <Pressable
          onPress={() => router.push("/create/palate")}
          style={{
            borderWidth: 2,
            borderColor: ACCENT,
            borderRadius: 999,
            paddingVertical: 14,
            alignItems: "center",
            marginTop: 4,
          }}
        >
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 15, color: ACCENT }}>
            팔레트 선택 →
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
