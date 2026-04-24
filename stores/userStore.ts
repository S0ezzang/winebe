import { create } from "zustand";

interface TasteProfile {
  dominantBody: string;
  dominantAroma: string[];
  preferredTypes: string[];
  avgRating: number;
  totalTastings: number;
}

interface UserState {
  userId: string | null;
  email: string | null;
  tasteProfile: TasteProfile | null;
  setUser: (userId: string, email: string) => void;
  setProfile: (profile: TasteProfile) => void;
  clearUser: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  userId: null,
  email: null,
  tasteProfile: null,

  setUser: (userId, email) => set({ userId, email }),
  setProfile: (tasteProfile) => set({ tasteProfile }),
  clearUser: () => set({ userId: null, email: null, tasteProfile: null }),
}));
