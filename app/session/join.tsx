import {
  View, Text, TextInput, Pressable, SafeAreaView,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { findSession } from "../../lib/session";
import { useSessionStore } from "../../stores/sessionStore";

const ACCENT = "#8b2635";
const TEXT   = "#111111";

export default function JoinSessionScreen() {
  const router = useRouter();
  const { setSession, setNickname } = useSessionStore();

  const [code, setCode]         = useState("");
  const [nickname, setNick]     = useState("");
  const [loading, setLoading]   = useState(false);

  async function handleJoin() {
    const trimmedCode = code.trim().toUpperCase();
    if (trimmedCode.length < 4) { Alert.alert("코드를 입력하세요"); return; }
    setLoading(true);
    try {
      const session = await findSession(trimmedCode);

      if (!session) {
        Alert.alert("세션을 찾을 수 없어요", `'${trimmedCode}' 코드를 확인해주세요.`);
        return;
      }
      if (session.status === "CLOSED") {
        Alert.alert("종료된 시음회예요", "호스트에게 문의해주세요.");
        return;
      }

      setNickname(nickname.trim() || "Guest");
      setSession(session, false);
      router.replace(`/session/${session.id}`);
    } catch (e) {
      Alert.alert("연결 오류", "네트워크를 확인하고 다시 시도해주세요.\n" + String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, paddingHorizontal: 24, justifyContent: "center" }}>
        {/* Back */}
        <Pressable onPress={() => router.back()} style={{ marginBottom: 32 }}>
          <Text style={{ color: ACCENT, fontSize: 22 }}>←</Text>
        </Pressable>

        <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 32, color: ACCENT, marginBottom: 6 }}>시음회 참여</Text>
        <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 14, color: "#888888", marginBottom: 36 }}>
          호스트에게 받은 코드를 입력하세요
        </Text>

        {/* Code input */}
        <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 8 }}>
          세션 코드 *
        </Text>
        <TextInput
          style={{
            backgroundColor: "#f9f9f9", borderWidth: 1.5, borderColor: "#e0e0e0",
            borderRadius: 14, paddingHorizontal: 20, paddingVertical: 16,
            fontFamily: "Caveat_700Bold", fontSize: 28, color: TEXT,
            textAlign: "center", letterSpacing: 6, marginBottom: 16,
          }}
          placeholder="SS1234"
          placeholderTextColor="#cccccc"
          value={code}
          onChangeText={(t) => setCode(t.toUpperCase())}
          autoCapitalize="characters"
          maxLength={8}
          returnKeyType="next"
        />

        {/* Nickname */}
        <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 8 }}>
          닉네임 (선택)
        </Text>
        <TextInput
          style={{
            backgroundColor: "#f9f9f9", borderWidth: 1.5, borderColor: "#e0e0e0",
            borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
            fontFamily: "NotoSansKR_400Regular", fontSize: 15, color: TEXT, marginBottom: 32,
          }}
          placeholder="예: 소영, 참여자A"
          placeholderTextColor="#cccccc"
          value={nickname}
          onChangeText={setNick}
          maxLength={12}
          returnKeyType="done"
          onSubmitEditing={handleJoin}
        />

        <Pressable
          onPress={handleJoin}
          disabled={loading}
          style={{ backgroundColor: ACCENT, borderRadius: 999, paddingVertical: 15, alignItems: "center" }}
        >
          {loading ? <ActivityIndicator color="#ffffff" /> : (
            <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 16, color: "#ffffff" }}>
              참여하기
            </Text>
          )}
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
