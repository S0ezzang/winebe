import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";

interface Props {
  current: number;
  total: number;
  title: string;
  onBack?: () => void;
}

export default function StepHeader({ current, total, title, onBack }: Props) {
  const router = useRouter();

  return (
    <View className="px-6 pt-14 pb-4">
      <View className="flex-row items-center justify-between mb-4">
        <Pressable onPress={onBack ?? (() => router.back())} className="p-1">
          <Text className="text-wine-muted text-lg">←</Text>
        </Pressable>
        <Text className="text-wine-muted text-sm font-inter">
          {current} / {total}
        </Text>
        <View className="w-8" />
      </View>

      <View className="flex-row gap-1 mb-4">
        {Array.from({ length: total }).map((_, i) => (
          <View
            key={i}
            className={`flex-1 h-0.5 rounded-full ${i < current ? "bg-wine-gold" : "bg-wine-charcoal"}`}
          />
        ))}
      </View>

      <Text className="text-wine-cream text-2xl font-playfair">{title}</Text>
    </View>
  );
}
