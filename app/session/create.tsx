import {
  View, Text, TextInput, Pressable, SafeAreaView,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { createSession, SessionWineItem } from "../../lib/session";
import { useSessionStore } from "../../stores/sessionStore";
import { useUserStore } from "../../stores/userStore";

const ACCENT = "#8b2635";
const TEXT   = "#111111";

const inputStyle = {
  backgroundColor: "#f9f9f9",
  borderWidth: 1.5,
  borderColor: "#e0e0e0",
  borderRadius: 12,
  paddingHorizontal: 14,
  paddingVertical: 11,
  fontFamily: "NotoSansKR_400Regular",
  fontSize: 15,
  color: TEXT,
} as const;

export default function CreateSessionScreen() {
  const router = useRouter();
  const { setSession } = useSessionStore();
  const { userId } = useUserStore();

  const [title, setTitle]     = useState("");
  const [wines, setWines]     = useState<SessionWineItem[]>([]);
  const [wineName, setWineName]   = useState("");
  const [wineVintage, setWineVintage] = useState("");
  const [creating, setCreating] = useState(false);

  function addWine() {
    if (!wineName.trim()) return;
    setWines((prev) => [
      ...prev,
      { id: `${Date.now()}`, name: wineName.trim(), vintage: wineVintage ? parseInt(wineVintage) : undefined, order: prev.length + 1 },
    ]);
    setWineName("");
    setWineVintage("");
  }

  function removeWine(id: string) {
    setWines((prev) => prev.filter((w) => w.id !== id).map((w, i) => ({ ...w, order: i + 1 })));
  }

  async function handleCreate() {
    if (!title.trim()) { Alert.alert("시음회 제목을 입력하세요"); return; }
    if (wines.length === 0) { Alert.alert("와인을 1개 이상 추가하세요"); return; }

    setCreating(true);
    try {
      const session = await createSession({
        title: title.trim(),
        wines,
        hostUserId: userId ?? `host-${Date.now()}`,
      });

      if (!session) {
        // Fallback: local mock session for demo without Supabase
        const mockSession = {
          id: `mock-${Date.now()}`,
          hostUserId: userId ?? "host",
          sessionCode: `SS${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
          title: title.trim(),
          wines,
          participantCount: 1,
          status: "ACTIVE" as const,
          createdAt: new Date().toISOString(),
        };
        setSession(mockSession, true);
        router.replace(`/session/${mockSession.id}`);
        return;
      }

      setSession(session, true);
      router.replace(`/session/${session.id}`);
    } finally {
      setCreating(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
          <Pressable onPress={() => router.back()} style={{ paddingRight: 12, paddingVertical: 6 }}>
            <Text style={{ color: ACCENT, fontSize: 22 }}>←</Text>
          </Pressable>
          <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 26, color: ACCENT }}>새 시음회 만들기</Text>
        </View>

        <ScrollView style={{ flex: 1, paddingHorizontal: 20 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Title */}
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 8 }}>
            시음회 제목 *
          </Text>
          <TextInput
            style={{ ...inputStyle, marginBottom: 24 }}
            placeholder="예: 4월 scoop&sip 시음회"
            placeholderTextColor="#aaaaaa"
            value={title}
            onChangeText={setTitle}
          />

          {/* Wine list */}
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 12 }}>
            와인 목록 *
          </Text>

          {wines.map((w) => (
            <View key={w.id} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 12, paddingHorizontal: 14, backgroundColor: "#f9f9f9", borderRadius: 12, marginBottom: 8 }}>
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: ACCENT, alignItems: "center", justifyContent: "center", marginRight: 12 }}>
                <Text style={{ color: "#ffffff", fontSize: 12, fontFamily: "NotoSansKR_500Medium" }}>{w.order}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: "PlayfairDisplay_700Bold", fontSize: 15, color: TEXT }}>{w.name}</Text>
                {w.vintage ? <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 12, color: "#888888" }}>{w.vintage}</Text> : null}
              </View>
              <Pressable onPress={() => removeWine(w.id)} style={{ padding: 6 }}>
                <Text style={{ color: "#cccccc", fontSize: 18 }}>✕</Text>
              </Pressable>
            </View>
          ))}

          {/* Add wine input */}
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
            <TextInput
              style={{ ...inputStyle, flex: 1 }}
              placeholder="와인 이름"
              placeholderTextColor="#aaaaaa"
              value={wineName}
              onChangeText={setWineName}
              returnKeyType="next"
            />
            <TextInput
              style={{ ...inputStyle, width: 80 }}
              placeholder="빈티지"
              placeholderTextColor="#aaaaaa"
              keyboardType="numeric"
              value={wineVintage}
              onChangeText={setWineVintage}
              returnKeyType="done"
              onSubmitEditing={addWine}
            />
          </View>
          <Pressable
            onPress={addWine}
            disabled={!wineName.trim()}
            style={{ borderWidth: 1.5, borderColor: wineName.trim() ? ACCENT : "#e0e0e0", borderStyle: "dashed", borderRadius: 12, paddingVertical: 11, alignItems: "center", marginBottom: 32 }}
          >
            <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 14, color: wineName.trim() ? ACCENT : "#aaaaaa" }}>
              + 와인 추가
            </Text>
          </Pressable>

          {/* Create button */}
          <Pressable
            onPress={handleCreate}
            disabled={creating}
            style={{ backgroundColor: ACCENT, borderRadius: 999, paddingVertical: 15, alignItems: "center", marginBottom: 40 }}
          >
            {creating ? <ActivityIndicator color="#ffffff" /> : (
              <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 16, color: "#ffffff" }}>
                시음회 시작하기 🍷
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
