import { create } from "zustand";
import { SessionData, SessionTasting } from "../lib/session";

interface SessionState {
  session: SessionData | null;
  isHost: boolean;
  nickname: string;
  tastings: SessionTasting[];
  setSession: (s: SessionData, isHost: boolean) => void;
  setNickname: (n: string) => void;
  setTastings: (t: SessionTasting[]) => void;
  addTasting: (t: SessionTasting) => void;
  clearSession: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  session: null,
  isHost: false,
  nickname: "나",
  tastings: [],

  setSession: (session, isHost) => set({ session, isHost }),
  setNickname: (nickname) => set({ nickname }),
  setTastings: (tastings) => set({ tastings }),
  addTasting: (t) => set((s) => ({ tastings: [t, ...s.tastings] })),
  clearSession: () => set({ session: null, isHost: false, tastings: [] }),
}));
