/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        wine: {
          /* home screen — warm cream palette */
          bg: "#ffffff",
          accent: "#8b2635",
          text: "#111111",
          muted: "#444444",
          /* card screens — dark palette */
          black: "#0a0a0a",
          charcoal: "#1a1a1a",
          gold: "#C9A84C",
          cream: "#F5F0E8",
          dim: "#6b6b6b",
        },
      },
      fontFamily: {
        caveat: ["Caveat_700Bold"],
        noto: ["NotoSansKR_400Regular", "NotoSansKR_300Light", "NotoSansKR_500Medium"],
        playfair: ["PlayfairDisplay_700Bold"],
        inter: ["Inter_400Regular", "Inter_600SemiBold"],
        "space-grotesk": ["SpaceGrotesk_400Regular", "SpaceGrotesk_700Bold"],
      },
    },
  },
  plugins: [],
};
