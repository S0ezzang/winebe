import {
  View, Text, Pressable, SafeAreaView, ScrollView,
  Alert, ActivityIndicator, Share, FlatList,
} from "react-native";
import { useEffect, useState, useRef } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSessionStore } from "../../stores/sessionStore";
import { useTastingStore } from "../../stores/tastingStore";
import { getSessionTastings, closeSession, SessionTasting, SessionWineItem } from "../../lib/session";
import { supabase } from "../../lib/supabase";

const ACCENT = "#8b2635";
const TEXT   = "#111111";

type Tab = "lineup" | "live" | "results";

/* ── Mock tastings for demo ── */
const MOCK_TASTINGS: SessionTasting[] = [
  { id: "m1", userId: "u1", nickname: "소영", wineName: "Château Margaux", wineType: "RED", rating: 4.5, comment: "완벽한 밸런스", aromaKeywords: ["체리", "오크", "바닐라"], createdAt: new Date().toISOString() },
  { id: "m2", userId: "u2", nickname: "지민", wineName: "Château Margaux", wineType: "RED", rating: 4.0, aromaKeywords: ["블랙베리", "가죽"], createdAt: new Date().toISOString() },
  { id: "m3", userId: "u3", nickname: "현우", wineName: "Puligny-Montrachet", wineType: "WHITE", rating: 4.5, comment: "미네랄이 살아있다", aromaKeywords: ["레몬", "미네랄"], createdAt: new Date().toISOString() },
];

function StarText({ rating, size = 14 }: { rating: number; size?: number }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <Text style={{ color: ACCENT, fontSize: size }}>
      {"★".repeat(full)}{half ? "½" : ""}{"☆".repeat(5 - full - (half ? 1 : 0))}
      {"  "}{rating.toFixed(1)}
    </Text>
  );
}

/* ── Lineup tab ── */
function LineupTab({ wines, onRecordWine }: { wines: SessionWineItem[]; onRecordWine: (wine: SessionWineItem) => void }) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      {wines.length === 0 ? (
        <View style={{ paddingTop: 60, alignItems: "center" }}>
          <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 14, color: "#aaaaaa" }}>등록된 와인이 없어요</Text>
        </View>
      ) : (
        wines.map((wine) => (
          <View key={wine.id} style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#f9f9f9", borderRadius: 16, padding: 16, marginBottom: 10 }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: ACCENT, alignItems: "center", justifyContent: "center", marginRight: 14 }}>
              <Text style={{ color: "#ffffff", fontFamily: "Caveat_700Bold", fontSize: 16 }}>{wine.order}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "PlayfairDisplay_700Bold", fontSize: 16, color: TEXT }} numberOfLines={1}>{wine.name}</Text>
              {wine.vintage ? <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 12, color: "#888888" }}>{wine.vintage}</Text> : null}
            </View>
            <Pressable
              onPress={() => onRecordWine(wine)}
              style={{ backgroundColor: ACCENT, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 }}
            >
              <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 12, color: "#ffffff" }}>기록</Text>
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
  );
}

/* ── Live tab ── */
function LiveTab({ tastings, wines }: { tastings: SessionTasting[]; wines: SessionWineItem[] }) {
  // Group by wine name
  const groups: Record<string, SessionTasting[]> = {};
  for (const t of tastings) {
    if (!groups[t.wineName]) groups[t.wineName] = [];
    groups[t.wineName].push(t);
  }

  const wineOrder = wines.map((w) => w.name);
  const wineNames = [
    ...wineOrder.filter((n) => groups[n]),
    ...Object.keys(groups).filter((n) => !wineOrder.includes(n)),
  ];

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      {tastings.length === 0 ? (
        <View style={{ paddingTop: 60, alignItems: "center" }}>
          <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 14, color: "#aaaaaa" }}>아직 기록이 없어요</Text>
          <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 13, color: "#cccccc", marginTop: 6 }}>라인업 탭에서 와인을 기록하면 여기 실시간으로 나타나요</Text>
        </View>
      ) : (
        wineNames.map((wineName) => {
          const records = groups[wineName] ?? [];
          const avg = records.reduce((s, r) => s + r.rating, 0) / records.length;
          return (
            <View key={wineName} style={{ marginBottom: 16, borderRadius: 16, borderWidth: 1, borderColor: "#e8e8e8", overflow: "hidden" }}>
              <View style={{ backgroundColor: "#fafafa", paddingHorizontal: 16, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Text style={{ fontFamily: "PlayfairDisplay_700Bold", fontSize: 15, color: TEXT, flex: 1 }} numberOfLines={1}>{wineName}</Text>
                <View style={{ alignItems: "flex-end" }}>
                  <StarText rating={avg} size={12} />
                  <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 10, color: "#888888" }}>평균 · {records.length}명</Text>
                </View>
              </View>
              {records.map((r) => (
                <View key={r.id} style={{ paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: 1, borderTopColor: "#f0f0f0", flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: `${ACCENT}18`, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT }}>
                      {r.nickname?.charAt(0) ?? "?"}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                      <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 13, color: TEXT }}>{r.nickname}</Text>
                      <StarText rating={r.rating} size={12} />
                    </View>
                    {r.aromaKeywords && r.aromaKeywords.length > 0 && (
                      <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 11, color: "#888888", marginTop: 2 }}>
                        {r.aromaKeywords.join(" · ")}
                      </Text>
                    )}
                    {r.comment ? (
                      <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 12, color: TEXT, fontStyle: "italic", marginTop: 3 }}>
                        "{r.comment}"
                      </Text>
                    ) : null}
                  </View>
                </View>
              ))}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

/* ── Results tab ── */
function ResultsTab({ tastings, wines }: { tastings: SessionTasting[]; wines: SessionWineItem[] }) {
  const groups: Record<string, SessionTasting[]> = {};
  for (const t of tastings) {
    if (!groups[t.wineName]) groups[t.wineName] = [];
    groups[t.wineName].push(t);
  }

  const ranked = Object.entries(groups)
    .map(([name, records]) => ({
      name,
      avg: records.reduce((s, r) => s + r.rating, 0) / records.length,
      count: records.length,
    }))
    .sort((a, b) => b.avg - a.avg);

  const best = ranked[0];

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      {ranked.length === 0 ? (
        <View style={{ paddingTop: 60, alignItems: "center" }}>
          <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 14, color: "#aaaaaa" }}>아직 기록이 없어요</Text>
        </View>
      ) : (
        <>
          {/* Best wine */}
          {best && (
            <View style={{ backgroundColor: `${ACCENT}10`, borderRadius: 20, padding: 20, marginBottom: 20, borderWidth: 1.5, borderColor: `${ACCENT}33` }}>
              <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 8 }}>
                🏆  오늘의 BEST WINE
              </Text>
              <Text style={{ fontFamily: "PlayfairDisplay_700Bold", fontSize: 22, color: TEXT, marginBottom: 6 }}>{best.name}</Text>
              <StarText rating={best.avg} size={18} />
              <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 12, color: "#888888", marginTop: 4 }}>
                {best.count}명 평균
              </Text>
            </View>
          )}

          {/* Ranking */}
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 12 }}>
            전체 랭킹
          </Text>
          {ranked.map((item, i) => (
            <View key={item.name} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#f0f0f0" }}>
              <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 20, color: i === 0 ? ACCENT : "#888888", width: 32 }}>
                {i + 1}
              </Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: "PlayfairDisplay_700Bold", fontSize: 15, color: TEXT }} numberOfLines={1}>{item.name}</Text>
                <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 11, color: "#888888" }}>{item.count}명 기록</Text>
              </View>
              <StarText rating={item.avg} size={13} />
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

/* ── Main screen ── */
export default function SessionRoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { session, isHost, nickname, tastings, setTastings, addTasting, clearSession } = useSessionStore();
  const { updateDraft, setMode, resetDraft } = useTastingStore();

  const [activeTab, setActiveTab] = useState<Tab>("lineup");
  const [loading, setLoading]     = useState(false);
  const [liveCount, setLiveCount] = useState(0);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const currentSession = session;

  useEffect(() => {
    if (!currentSession) return;

    // Load initial tastings
    setLoading(true);
    getSessionTastings(currentSession.id)
      .then((data) => { setTastings(data.length > 0 ? data : MOCK_TASTINGS); })
      .catch(() => setTastings(MOCK_TASTINGS))
      .finally(() => setLoading(false));

    // Realtime subscription
    const ch = supabase
      .channel(`session-${currentSession.id}`)
      .on(
        "postgres_changes" as Parameters<ReturnType<typeof supabase.channel>["on"]>[0],
        { event: "INSERT", schema: "public", table: "wine_tastings", filter: `session_id=eq.${currentSession.id}` } as Parameters<ReturnType<typeof supabase.channel>["on"]>[1],
        (payload: { new: Record<string, unknown> }) => {
          const r = payload.new;
          addTasting({
            id: r.id as string,
            userId: r.user_id as string,
            nickname: nickname,
            wineName: r.wine_name as string,
            wineType: r.wine_type as string,
            rating: r.rating as number,
            comment: r.comment as string | undefined,
            aromaKeywords: [],
            createdAt: r.created_at as string,
          });
        }
      )
      .subscribe();

    channelRef.current = ch;
    return () => { supabase.removeChannel(ch); };
  }, [currentSession?.id]);

  function handleRecordWine(wine: SessionWineItem) {
    resetDraft();
    updateDraft({
      wineName: wine.name,
      vintage: wine.vintage,
      sessionId: currentSession?.id,
    });
    setMode("QUICK");
    router.push("/create/basic");
  }

  async function handleClose() {
    Alert.alert("시음회 종료", "시음회를 종료하시겠어요?", [
      { text: "취소", style: "cancel" },
      {
        text: "종료",
        style: "destructive",
        onPress: async () => {
          if (currentSession) await closeSession(currentSession.id);
          clearSession();
          router.replace("/(tabs)");
        },
      },
    ]);
  }

  async function handleShare() {
    const code = currentSession?.sessionCode ?? "";
    await Share.share({
      message: `🍷 ${currentSession?.title ?? "시음회"}에 초대합니다!\n\nWine-Be 앱에서 코드를 입력하세요\n👉 코드: ${code}`,
    });
  }

  if (!currentSession) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff", alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 14, color: "#aaaaaa" }}>세션 정보를 불러오는 중...</Text>
        <Pressable onPress={() => router.replace("/(tabs)")} style={{ marginTop: 20 }}>
          <Text style={{ color: ACCENT, fontFamily: "NotoSansKR_500Medium" }}>← 홈으로</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const TABS: { id: Tab; label: string }[] = [
    { id: "lineup",  label: "라인업" },
    { id: "live",    label: `실시간 기록 ${tastings.length > 0 ? `(${tastings.length})` : ""}` },
    { id: "results", label: "결과" },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <View style={{ backgroundColor: `${ACCENT}15`, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 }}>
                <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 15, color: ACCENT, letterSpacing: 2 }}>
                  {currentSession.sessionCode}
                </Text>
              </View>
              <View style={{ backgroundColor: "#e8ffe8", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 10, color: "#2e7d32" }}>
                  {currentSession.status === "ACTIVE" ? "진행 중" : "종료됨"}
                </Text>
              </View>
            </View>
            <Text style={{ fontFamily: "PlayfairDisplay_700Bold", fontSize: 18, color: TEXT }} numberOfLines={1}>
              {currentSession.title}
            </Text>
            <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 12, color: "#888888", marginTop: 2 }}>
              와인 {currentSession.wines.length}종 · {isHost ? "호스트" : nickname}
            </Text>
          </View>

          <View style={{ gap: 8 }}>
            <Pressable onPress={handleShare} style={{ borderWidth: 1.5, borderColor: ACCENT, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 }}>
              <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 12, color: ACCENT }}>공유</Text>
            </Pressable>
            {isHost && (
              <Pressable onPress={handleClose} style={{ borderWidth: 1.5, borderColor: "#dddddd", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 12, color: "#888888" }}>종료</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View style={{ flexDirection: "row", paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: "#f0f0f0" }}>
        {TABS.map((tab) => (
          <Pressable
            key={tab.id}
            onPress={() => setActiveTab(tab.id)}
            style={{ paddingVertical: 10, paddingHorizontal: 4, marginRight: 20, borderBottomWidth: 2, borderBottomColor: activeTab === tab.id ? ACCENT : "transparent" }}
          >
            <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 13, color: activeTab === tab.id ? ACCENT : "#888888" }}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Tab content */}
      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={ACCENT} />
        </View>
      ) : (
        <>
          {activeTab === "lineup"  && <LineupTab wines={currentSession.wines} onRecordWine={handleRecordWine} />}
          {activeTab === "live"    && <LiveTab tastings={tastings} wines={currentSession.wines} />}
          {activeTab === "results" && <ResultsTab tastings={tastings} wines={currentSession.wines} />}
        </>
      )}
    </SafeAreaView>
  );
}
