import { View, Text } from "react-native";
import { CardProps, getRatingStars, getAromaKeywords, getPalateText, getFinishText, getEffectiveColors, getEffectiveFonts } from "./CardBase";

export default function ClassicBlack({ tasting, size = 360 }: CardProps) {
  const keywords = getAromaKeywords(tasting);
  const palateText = getPalateText(tasting);
  const finishText = getFinishText(tasting);
  const r = size / 360;

  const c = getEffectiveColors(tasting, "#0a0a0a", "#F5F0E8", "#C9A84C", "#6b6b6b", "#1a1a1a");
  const f = getEffectiveFonts(tasting, "PlayfairDisplay_700Bold", "Inter_400Regular");

  return (
    <View style={{ width: size, height: size, backgroundColor: c.bg, padding: 28 * r, justifyContent: "space-between" }}>
      <View>
        <Text style={{ color: c.accent, fontSize: 10 * r, letterSpacing: 3, fontFamily: f.body, marginBottom: 8 * r }}>
          {tasting.wineType?.toUpperCase()} · {tasting.region ?? ""}
        </Text>
        <Text style={{ color: c.text, fontSize: 28 * r, fontFamily: f.heading, lineHeight: 34 * r, textTransform: "uppercase", marginBottom: 4 * r }} numberOfLines={2}>
          {tasting.wineName ?? "WINE NAME"}
        </Text>
        {tasting.vintage && (
          <Text style={{ color: c.muted, fontSize: 14 * r, fontFamily: f.body }}>{tasting.vintage}</Text>
        )}
      </View>

      <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.border, paddingVertical: 16 * r, gap: 8 * r }}>
        <Text style={{ color: c.accent, fontSize: 22 * r, letterSpacing: 2 }}>
          {getRatingStars(tasting.rating ?? 0)}
          {"  "}
          <Text style={{ fontSize: 16 * r, fontFamily: f.body }}>{(tasting.rating ?? 0).toFixed(1)}</Text>
        </Text>
        {keywords.length > 0 && (
          <Text style={{ color: c.text, fontSize: 13 * r, fontFamily: f.body, letterSpacing: 1 }}>
            {keywords.join("  ·  ")}
          </Text>
        )}
        {palateText ? (
          <Text style={{ color: c.muted, fontSize: 12 * r, fontFamily: f.body, fontStyle: "italic" }}>{palateText}</Text>
        ) : null}
      </View>

      <View style={{ gap: 6 * r }}>
        {tasting.comment ? (
          <Text style={{ color: c.text, fontSize: 14 * r, fontFamily: f.heading, fontStyle: "italic" }}>
            "{tasting.comment}"
          </Text>
        ) : null}
        {finishText ? (
          <Text style={{ color: c.muted, fontSize: 11 * r, fontFamily: f.body }}>Finish: {finishText}</Text>
        ) : null}
        {tasting.foodPairing && tasting.foodPairing.length > 0 && (
          <Text style={{ color: c.muted, fontSize: 10 * r, fontFamily: f.body }}>
            Pairs with: {tasting.foodPairing.slice(0, 3).join(", ")}
          </Text>
        )}
        <View style={{ height: 1, backgroundColor: c.border, marginTop: 4 * r }} />
      </View>
    </View>
  );
}
