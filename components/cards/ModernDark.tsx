import { View, Text } from "react-native";
import { CardProps, getRatingStars, getAromaKeywords, getEffectiveColors, getEffectiveFonts } from "./CardBase";

export default function ModernDark({ tasting, size = 360 }: CardProps) {
  const keywords = getAromaKeywords(tasting);
  const r = size / 360;

  const c = getEffectiveColors(tasting, "#111111", "#FFFFFF", "#C9A84C", "#555555", "#222222");
  const f = getEffectiveFonts(tasting, "SpaceGrotesk_700Bold", "SpaceGrotesk_400Regular");

  return (
    <View style={{ width: size, height: size, backgroundColor: c.bg, padding: 28 * r, justifyContent: "space-between" }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ borderWidth: 1, borderColor: c.accent, paddingHorizontal: 10 * r, paddingVertical: 3 * r, borderRadius: 4 * r }}>
          <Text style={{ color: c.accent, fontSize: 9 * r, letterSpacing: 2, fontFamily: f.body }}>{tasting.wineType ?? "WINE"}</Text>
        </View>
        {tasting.vintage && <Text style={{ color: c.muted, fontSize: 12 * r, fontFamily: f.body }}>{tasting.vintage}</Text>}
      </View>

      <Text style={{ color: c.text, fontSize: 36 * r, fontFamily: f.heading, lineHeight: 40 * r, textTransform: "uppercase" }} numberOfLines={3}>
        {tasting.wineName ?? "WINE"}
      </Text>

      <Text style={{ color: c.accent, fontSize: 18 * r, letterSpacing: 3 }}>{getRatingStars(tasting.rating ?? 0)}</Text>

      {keywords.length > 0 && (
        <View style={{ flexDirection: "row", gap: 8 * r }}>
          {keywords.map((k) => (
            <Text key={k} style={{ color: c.muted, fontSize: 11 * r, fontFamily: f.body, letterSpacing: 1, textTransform: "lowercase" }}>
              /{k}
            </Text>
          ))}
        </View>
      )}

      {tasting.comment ? (
        <Text style={{ color: c.text, fontSize: 14 * r, fontFamily: f.body, borderLeftWidth: 2, borderLeftColor: c.accent, paddingLeft: 10 * r }}>
          {tasting.comment}
        </Text>
      ) : null}

      <View style={{ borderTopWidth: 1, borderColor: c.border, paddingTop: 8 * r }} />
    </View>
  );
}
