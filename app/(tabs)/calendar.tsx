import {
  View, Text, Pressable, ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import Svg, { Circle, Rect, Defs, Pattern } from "react-native-svg";
import { loadTastingsByDate, SavedTasting } from "../../lib/storage";

const BG = "#ffffff";
const ACCENT = "#8b2635";
const TEXT = "#111111";

const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

const TYPE_DOT: Record<string, string> = {
  RED:      "#e03030",
  WHITE:    "#f5c518",
  SPARKLING:"#b0b8c8",
  ROSE:     "#f06080",
  DESSERT:  "#c8903a",
};


function getDaysInMonth(y: number, m: number) { return new Date(y, m + 1, 0).getDate(); }
function getFirstDay(y: number, m: number)    { return new Date(y, m, 1).getDay(); }
function dateKey(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function StarText({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <Text style={{ color: ACCENT, fontSize: 13 }}>
      {"★".repeat(full)}{half ? "½" : ""}{"☆".repeat(5 - full - (half ? 1 : 0))}
      {"  "}{rating.toFixed(1)}
    </Text>
  );
}

function LogCard({ log }: { log: SavedTasting }) {
  const dotColor = TYPE_DOT[log.wineType ?? "RED"] ?? ACCENT;
  const keywords = (log.aromaGroups ?? []).flatMap((g) => g.selected ?? []).slice(0, 3);
  return (
    <View style={{ paddingVertical: 16, paddingHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: "#e8e8e8" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: dotColor }} />
        <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: "#888888", letterSpacing: 1.5 }}>
          {log.wineType}
        </Text>
      </View>
      <Text style={{ fontFamily: "PlayfairDisplay_700Bold", fontSize: 17, color: TEXT, marginBottom: 4 }} numberOfLines={1}>
        {log.wineName}{log.vintage ? `  ${log.vintage}` : ""}
      </Text>
      {(log.region || log.grape) ? (
        <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 12, color: "#888888", marginBottom: 6 }}>
          {[log.region, log.grape].filter(Boolean).join("  ·  ")}
        </Text>
      ) : null}
      <StarText rating={log.rating ?? 0} />
      {keywords.length > 0 && (
        <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 12, color: "#888888", marginTop: 4 }}>
          {keywords.join("  ·  ")}
        </Text>
      )}
      {log.comment ? (
        <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 13, color: TEXT, fontStyle: "italic", marginTop: 6 }}>
          "{log.comment}"
        </Text>
      ) : null}
    </View>
  );
}

function DotTexture() {
  return (
    <View style={{ position: "absolute", inset: 0 }} pointerEvents="none">
      <Svg width="100%" height="100%" style={{ opacity: 0.06 }}>
        <Defs>
          <Pattern id="dotsC" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
            <Circle cx="2" cy="2" r="1" fill={ACCENT} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#dotsC)" />
      </Svg>
    </View>
  );
}

export default function CalendarScreen() {
  const now = new Date();
  const [year, setYear]         = useState(now.getFullYear());
  const [month, setMonth]       = useState(now.getMonth());
  const [selected, setSelected] = useState<string | null>(null);
  const [logMap, setLogMap]     = useState<Record<string, SavedTasting[]>>({});

  // 탭 포커스될 때마다 해당 월 데이터 로드
  useFocusEffect(
    useCallback(() => {
      loadTastingsByDate(year, month).then(setLogMap);
    }, [year, month])
  );

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay    = getFirstDay(year, month);
  const today       = now.getDate();
  const isCurMonth  = year === now.getFullYear() && month === now.getMonth();

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const selectedLogs = selected ? (logMap[selected] ?? []) : [];
  const totalMonth   = Object.values(logMap).flat().length;

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); } else setMonth(m => m - 1);
    setSelected(null);
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0); } else setMonth(m => m + 1);
    setSelected(null);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      <DotTexture />

      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 }}>
        <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 34, color: ACCENT }}>다이어리</Text>
      </View>

      {/* Month nav */}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, marginBottom: 8 }}>
        <Pressable onPress={prevMonth} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: ACCENT, fontSize: 24 }}>‹</Text>
        </Pressable>
        <View style={{ alignItems: "center" }}>
          <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 17, color: TEXT }}>
            {year}년 {month + 1}월
          </Text>
          {totalMonth > 0 && (
            <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 12, color: "#888888", marginTop: 2 }}>
              이번 달 {totalMonth}개 기록
            </Text>
          )}
        </View>
        <Pressable onPress={nextMonth} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: ACCENT, fontSize: 24 }}>›</Text>
        </Pressable>
      </View>

      {/* Day headers */}
      <View style={{ flexDirection: "row", paddingHorizontal: 16, marginBottom: 2 }}>
        {DAYS.map((d, i) => (
          <Text key={d} style={{ flex: 1, textAlign: "center", fontFamily: "NotoSansKR_400Regular", fontSize: 12, color: i === 0 ? "#e03030" : i === 6 ? "#3060e0" : "#888888" }}>
            {d}
          </Text>
        ))}
      </View>

      {/* Calendar cells */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 12, marginBottom: 8 }}>
        {cells.map((day, i) => {
          const key = day ? dateKey(year, month, day) : null;
          const logs = key ? (logMap[key] ?? []) : [];
          const isToday = isCurMonth && day === today;
          const isSel   = key === selected;

          return (
            <View key={i} style={{ width: "14.28%", alignItems: "center", paddingVertical: 3 }}>
              {day ? (
                <Pressable
                  onPress={() => setSelected(key === selected ? null : key)}
                  style={{
                    width: 40, height: 44, alignItems: "center", justifyContent: "center",
                    borderRadius: 10,
                    backgroundColor: isSel ? `${ACCENT}15` : isToday ? "#f5f5f5" : "transparent",
                    borderWidth: isSel ? 1.5 : isToday ? 0.5 : 0,
                    borderColor: isSel ? ACCENT : "#cccccc",
                  }}
                >
                  <Text style={{ fontFamily: isSel ? "NotoSansKR_500Medium" : "NotoSansKR_400Regular", fontSize: 14, color: isToday ? ACCENT : TEXT }}>
                    {day}
                  </Text>
                  {logs.length > 0 && (
                    <View style={{ flexDirection: "row", gap: 2, marginTop: 2 }}>
                      {logs.slice(0, 3).map((l, di) => (
                        <View key={di} style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: TYPE_DOT[l.wineType ?? "RED"] }} />
                      ))}
                    </View>
                  )}
                </Pressable>
              ) : null}
            </View>
          );
        })}
      </View>

      {/* Legend */}
      <View style={{ flexDirection: "row", paddingHorizontal: 20, gap: 16, marginBottom: 12, flexWrap: "wrap" }}>
        {(["RED", "WHITE", "SPARKLING", "ROSE"] as const).map((type) => (
          <View key={type} style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: TYPE_DOT[type] }} />
            <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 11, color: "#888888" }}>
              {type === "RED" ? "레드" : type === "WHITE" ? "화이트" : type === "SPARKLING" ? "스파클링" : "로제"}
            </Text>
          </View>
        ))}
      </View>

      {/* Log list */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {selected ? (
          <View style={{ marginHorizontal: 16, borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: "#e8e8e8" }}>
            <View style={{ backgroundColor: "#fafafa", paddingHorizontal: 16, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 13, color: TEXT }}>
                {selected.replace(/^(\d+)-(\d+)-(\d+)$/, "$2월 $3일")} 기록
              </Text>
              <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 12, color: "#888888" }}>
                {selectedLogs.length}개
              </Text>
            </View>
            {selectedLogs.length > 0 ? (
              selectedLogs.map((log) => <LogCard key={log.id} log={log} />)
            ) : (
              <View style={{ paddingVertical: 32, alignItems: "center" }}>
                <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 14, color: "#aaaaaa" }}>이 날은 기록이 없어요</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={{ paddingVertical: 24, alignItems: "center" }}>
            <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 14, color: "#aaaaaa" }}>
              날짜를 탭하면 기록을 볼 수 있어요
            </Text>
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
