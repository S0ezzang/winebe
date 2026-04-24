import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import { useTastingStore } from "../../stores/tastingStore";
import { REGIONS, GRAPES } from "../../constants/wineData";
import Svg, { Circle, Rect, Defs, Pattern } from "react-native-svg";

const BG = "#ffffff";
const ACCENT = "#8b2635";
const TEXT = "#111111";

const schema = z.object({
  wineName: z.string().min(1, "와인 이름을 입력하세요").max(80),
  vintage: z.string().optional(),
  grape: z.string().optional(),
  region: z.string().optional(),
  rating: z.number().min(1).max(5),
  comment: z.string().max(60).optional(),
});

type FormData = z.infer<typeof schema>;

const inputStyle = {
  backgroundColor: "rgba(255,255,255,0.75)",
  borderWidth: 1.5,
  borderColor: `${ACCENT}44`,
  borderRadius: 12,
  paddingHorizontal: 14,
  paddingVertical: 12,
  fontFamily: "NotoSansKR_400Regular",
  fontSize: 15,
  color: TEXT,
} as const;

/* ── Star rating ── */
function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <View key={n} style={{ flexDirection: "row" }}>
          <Pressable
            style={{ width: 20, height: 36, justifyContent: "center", overflow: "hidden" }}
            onPress={() => onChange(n - 0.5)}
            hitSlop={4}
          >
            <Text style={{ fontSize: 34, color: value >= n - 0.5 ? ACCENT : `${ACCENT}28` }}>★</Text>
          </Pressable>
          <Pressable
            style={{ width: 20, height: 36, justifyContent: "center", overflow: "hidden" }}
            onPress={() => onChange(n)}
            hitSlop={4}
          >
            <Text style={{ fontSize: 34, marginLeft: -20, color: value >= n ? ACCENT : `${ACCENT}28` }}>★</Text>
          </Pressable>
        </View>
      ))}
      <Text style={{ marginLeft: 10, fontFamily: "Caveat_700Bold", fontSize: 26, color: TEXT }}>
        {value.toFixed(1)}
      </Text>
    </View>
  );
}

/* ── Chip picker with search ── */
function ChipPickerField({
  label,
  options,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);

  const filtered = query.trim()
    ? options.filter((o) => o.includes(query) || o.toLowerCase().includes(query.toLowerCase()))
    : options;

  const visible = filtered.slice(0, 16);

  function select(opt: string) {
    onChange(opt);
    setQuery(opt);
    setOpen(false);
  }

  function handleType(text: string) {
    setQuery(text);
    onChange(text);
    setOpen(true);
  }

  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 8 }}>
        {label}
      </Text>

      {/* Input row */}
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
        <TextInput
          style={{ ...inputStyle, flex: 1 }}
          placeholder={placeholder}
          placeholderTextColor={"#555555"}
          value={query}
          onChangeText={handleType}
          onFocus={() => setOpen(true)}
          returnKeyType="done"
          onSubmitEditing={() => setOpen(false)}
        />
        {value ? (
          <Pressable
            onPress={() => { onChange(""); setQuery(""); setOpen(true); }}
            style={{
              justifyContent: "center",
              paddingHorizontal: 10,
              borderRadius: 12,
              backgroundColor: `${ACCENT}18`,
              borderWidth: 1.5,
              borderColor: `${ACCENT}44`,
            }}
          >
            <Text style={{ color: ACCENT, fontSize: 16 }}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Chips */}
      {(open || !value) && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
          {visible.map((opt) => {
            const sel = value === opt;
            return (
              <Pressable
                key={opt}
                onPress={() => select(opt)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 999,
                  borderWidth: 1.5,
                  borderColor: sel ? ACCENT : `${ACCENT}44`,
                  backgroundColor: sel ? `${ACCENT}18` : "rgba(255,255,255,0.6)",
                }}
              >
                <Text
                  style={{
                    fontFamily: "NotoSansKR_400Regular",
                    fontSize: 12,
                    color: sel ? ACCENT : TEXT,
                  }}
                >
                  {opt}
                </Text>
              </Pressable>
            );
          })}
          {filtered.length > 16 && (
            <View style={{ paddingHorizontal: 10, paddingVertical: 6, justifyContent: "center" }}>
              <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 11, color: "#777777" }}>
                +{filtered.length - 16}개 더…
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Selected badge (when chips are collapsed) */}
      {!open && value && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: ACCENT }} />
          <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 12, color: ACCENT }}>
            {value} 선택됨
          </Text>
        </View>
      )}
    </View>
  );
}

/* ── Field wrapper ── */
function Field({ label, required, children, error }: {
  label: string; required?: boolean; children: React.ReactNode; error?: string;
}) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 8 }}>
        {label}{required && " *"}
      </Text>
      {children}
      {error && (
        <Text style={{ color: "#c0392b", fontSize: 11, marginTop: 4, fontFamily: "NotoSansKR_400Regular" }}>
          {error}
        </Text>
      )}
    </View>
  );
}

/* ── Photo picker ── */
function PhotoPickerSection({ photoUrl, onChange }: { photoUrl?: string; onChange: (uri: string | undefined) => void }) {
  async function pick(source: "camera" | "library") {
    try {
      const perm = source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (perm.status !== "granted") {
        if (!perm.canAskAgain) {
          Alert.alert(
            "권한 필요",
            source === "camera"
              ? "카메라 접근이 거부됐어요. 설정에서 허용해주세요."
              : "사진첩 접근이 거부됐어요. 설정에서 허용해주세요.",
            [
              { text: "취소", style: "cancel" },
              { text: "설정 열기", onPress: () => Linking.openSettings() },
            ]
          );
        }
        return;
      }

      const result = source === "camera"
        ? await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.85 })
        : await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.85 });

      if (!result.canceled && result.assets[0]) {
        onChange(result.assets[0].uri);
      }
    } catch {
      Alert.alert("오류", "사진을 불러올 수 없어요. 잠시 후 다시 시도해주세요.");
    }
  }

  return (
    <View style={{ marginBottom: 24 }}>
      <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 11, color: ACCENT, letterSpacing: 2, marginBottom: 10 }}>
        WINE PHOTO
      </Text>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        {photoUrl ? (
          <Pressable onPress={() => onChange(undefined)} style={{ position: "relative" }}>
            <Image source={{ uri: photoUrl }} style={{ width: 80, height: 80, borderRadius: 12, borderWidth: 2, borderColor: `${ACCENT}44` }} />
            <View style={{ position: "absolute", top: -6, right: -6, width: 20, height: 20, borderRadius: 10, backgroundColor: ACCENT, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: "#fff", fontSize: 11, fontWeight: "700" }}>✕</Text>
            </View>
          </Pressable>
        ) : (
          <View style={{ width: 80, height: 80, borderRadius: 12, borderWidth: 1.5, borderColor: `${ACCENT}33`, borderStyle: "dashed", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(139,38,53,0.04)" }}>
            <Text style={{ fontSize: 28 }}>📷</Text>
          </View>
        )}
        <View style={{ flex: 1, gap: 8 }}>
          <Pressable onPress={() => pick("camera")} style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: `${ACCENT}44`, backgroundColor: "rgba(255,255,255,0.75)" }}>
            <Text style={{ fontSize: 16 }}>📷</Text>
            <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 13, color: TEXT }}>카메라 촬영</Text>
          </Pressable>
          <Pressable onPress={() => pick("library")} style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: `${ACCENT}44`, backgroundColor: "rgba(255,255,255,0.75)" }}>
            <Text style={{ fontSize: 16 }}>🖼</Text>
            <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 13, color: TEXT }}>사진첩에서 선택</Text>
          </Pressable>
        </View>
      </View>
      {photoUrl && (
        <Text style={{ fontFamily: "NotoSansKR_300Light", fontSize: 11, color: "#888", marginTop: 8 }}>
          카드 배경 이미지로 사용됩니다 · 탭하면 제거
        </Text>
      )}
    </View>
  );
}

/* ── Main screen ── */
export default function BasicScreen() {
  const router = useRouter();
  const { draft, updateDraft } = useTastingStore();
  const isQuick = draft.tastingMode === "QUICK";

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      wineName: draft.wineName ?? "",
      vintage: draft.vintage ? String(draft.vintage) : "",
      grape: draft.grape ?? "",
      region: draft.region ?? "",
      rating: draft.rating ?? 4.0,
      comment: draft.comment ?? "",
    },
  });

  const rating = watch("rating");
  const region = watch("region");
  const grape = watch("grape");

  function onSubmit(data: FormData) {
    updateDraft({
      wineName: data.wineName,
      vintage: data.vintage ? parseInt(data.vintage) : undefined,
      grape: data.grape,
      region: data.region,
      rating: data.rating,
      comment: data.comment,
    });
    router.push(isQuick ? "/create/style" : "/create/aroma");
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      {/* Dot texture */}
      <View style={{ position: "absolute", inset: 0 }} pointerEvents="none">
        <Svg width="100%" height="100%" style={{ opacity: 0.1 }}>
          <Defs>
            <Pattern id="dotsB" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
              <Circle cx="2" cy="2" r="1" fill={ACCENT} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#dotsB)" />
        </Svg>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4, flexDirection: "row", alignItems: "center" }}>
          <Pressable onPress={() => router.back()} style={{ paddingRight: 12, paddingVertical: 6 }}>
            <Text style={{ color: ACCENT, fontSize: 22 }}>←</Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: "NotoSansKR_400Regular", fontSize: 11, color: "#888888", letterSpacing: 2 }}>
              {isQuick ? "3 / 5" : "3 / 6"}
            </Text>
            <Text style={{ fontFamily: "Caveat_700Bold", fontSize: 24, color: TEXT }}>기본 정보</Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: 20, marginBottom: 16 }}>
          {Array.from({ length: isQuick ? 5 : 6 }).map((_, i) => (
            <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < 3 ? ACCENT : `${ACCENT}22` }} />
          ))}
        </View>

        <ScrollView
          style={{ flex: 1, paddingHorizontal: 20 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Photo */}
          <PhotoPickerSection
            photoUrl={draft.photoUrl}
            onChange={(uri) => updateDraft({ photoUrl: uri })}
          />

          {/* Wine Name */}
          <Field label="WINE NAME" required error={errors.wineName?.message}>
            <Controller
              control={control}
              name="wineName"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={{ ...inputStyle, fontFamily: "Caveat_700Bold", fontSize: 18 }}
                  placeholder="예: Château Montrose"
                  placeholderTextColor={"#555555"}
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
          </Field>

          {/* Vintage */}
          <Field label="VINTAGE">
            <Controller
              control={control}
              name="vintage"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={inputStyle}
                  placeholder="예: 2021   (NV면 비워두세요)"
                  placeholderTextColor={"#555555"}
                  keyboardType="numeric"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
          </Field>

          {/* Rating */}
          <Field label="RATING" required>
            <StarRating value={rating} onChange={(v) => setValue("rating", v)} />
          </Field>

          {/* Region — chip picker */}
          {!isQuick && (
            <ChipPickerField
              label="REGION"
              options={REGIONS}
              value={region ?? ""}
              onChange={(v) => setValue("region", v)}
              placeholder="검색 또는 선택"
            />
          )}

          {/* Grape — chip picker */}
          {!isQuick && (
            <ChipPickerField
              label="GRAPE"
              options={GRAPES}
              value={grape ?? ""}
              onChange={(v) => setValue("grape", v)}
              placeholder="검색 또는 선택"
            />
          )}

          {/* Comment */}
          <Field label="한줄 코멘트">
            <Controller
              control={control}
              name="comment"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={{ ...inputStyle, fontFamily: "Caveat_700Bold", fontSize: 16 }}
                  placeholder='"밸런스가 훌륭하다"'
                  placeholderTextColor={"#555555"}
                  value={value}
                  onChangeText={onChange}
                  maxLength={60}
                />
              )}
            />
          </Field>

          {/* Next */}
          <Pressable
            onPress={handleSubmit(onSubmit)}
            style={{
              borderWidth: 2,
              borderColor: ACCENT,
              borderRadius: 999,
              paddingVertical: 14,
              alignItems: "center",
              marginBottom: 40,
              marginTop: 4,
            }}
          >
            <Text style={{ fontFamily: "NotoSansKR_500Medium", fontSize: 15, color: ACCENT }}>
              {isQuick ? "스타일 선택 →" : "아로마 선택 →"}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
