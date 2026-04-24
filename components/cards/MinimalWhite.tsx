import { View, Text } from "react-native";
import { CardProps, getRatingStars, getAromaKeywords, getPalateText, getEffectiveColors, getEffectiveFonts } from "./CardBase";

export default function MinimalWhite({ tasting, size = 360 }: CardProps) {
  const keywords = getAromaKeywords(tasting);
  const palateText = getPalateText(tasting);
  const r = size / 360;

  const c = getEffectiveColors(tasting, "#FFFFFF", "#0a0a0a", "#8B1A1A", "#9ca3af", "#e5e7eb");
  const f = getEffectiveFonts(tasting, "Inter_600SemiBold", "Inter_400Regular");

  return (
    <View style={{ width: size, height: size, backgroundColor: c.bg, padding: 32 * r, justifyContent: "space-between" }}>
      <View style={{ height: 3 * r, backgroundColor: c.accent, width: 40 * r, marginBottom: 16 * r }} />

      <View style={{ flex: 1 }}>
        <Text style={{ color: c.text, fontSize: 26 * r, fontFamily: f.heading, lineHeight: 32 * r, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 * r }} numberOfLines={2}>
          {tasting.wineName ?? "Wine Name"}
        </Text>
        {tasting.vintage && <Text style={{ color: c.muted, fontSize: 13 * r, fontFamily: f.body, marginBottom: 2 * r }}>{tasting.vintage}</Text>}
        {tasting.region && <Text style={{ color: c.muted, fontSize: 12 * r, fontFamily: f.body }}>{tasting.region}</Text>}
      </View>

      <View style={{ marginBottom: 16 * r }}>
        <Text style={{ color: c.accent, fontSize: 20 * r, letterSpacing: 2 }}>{getRatingStars(tasting.rating ?? 0)}</Text>
        <Text style={{ color: c.text, fontSize: 22 * r, fontFamily: f.heading, marginTop: 2 * r }}>{(tasting.rating ?? 0).toFixed(1)}</Text>
      </View>

      {keywords.length > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 * r, marginBottom: 12 * r }}>
          {keywords.map((k) => (
            <View key={k} style={{ paddingHorizontal: 10 * r, paddingVertical: 4 * r, borderWidth: 1, borderColor: c.border, borderRadius: 100 }}>
              <Text style={{ color: c.text, fontSize: 11 * r, fontFamily: f.body }}>{k}</Text>
            </View>
          ))}
        </View>
      )}

      {palateText ? <Text style={{ color: c.muted, fontSize: 11 * r, fontFamily: f.body, marginBottom: 12 * r, fontStyle: "italic" }}>{palateText}</Text> : null}
      {tasting.comment ? <Text style={{ color: c.text, fontSize: 13 * r, fontFamily: f.body, marginBottom: 12 * r }}>"{tasting.comment}"</Text> : null}

      <View style={{ borderTopWidth: 1, borderColor: c.border, paddingTop: 10 * r }} />
    </View>
  );
}
