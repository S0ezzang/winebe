import { supabase } from "./supabase";
import { WineTasting } from "../constants/types";

export interface SessionWineItem {
  id: string;
  name: string;
  vintage?: number;
  order: number;
}

export interface SessionTasting {
  id: string;
  nickname: string;
  wineName: string;
  wineType: string;
  rating: number;
  comment?: string;
  aromaKeywords?: string[];
  createdAt: string;
}

export interface SessionData {
  id: string;
  hostUserId: string;
  sessionCode: string;
  title: string;
  wines: SessionWineItem[];
  participantCount: number;
  status: "ACTIVE" | "CLOSED";
  createdAt: string;
}

export function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "SS";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

/* ── Create session ── */
export async function createSession(payload: {
  title: string;
  wines: SessionWineItem[];
  hostUserId: string;
}): Promise<SessionData | null> {
  const code = generateCode();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;
  const { data, error } = await db
    .from("tasting_sessions")
    .insert({
      host_user_id: payload.hostUserId,
      session_code: code,
      title: payload.title,
      wines: payload.wines,
      participant_count: 1,
      status: "ACTIVE",
    })
    .select()
    .single();

  if (error) { console.error("createSession:", error.message); return null; }
  return mapSession(data as Record<string, unknown>);
}

/* ── Find session by code ── */
export async function findSession(code: string): Promise<SessionData | null> {
  const { data, error } = await supabase
    .from("tasting_sessions")
    .select("*")
    .eq("session_code", code.toUpperCase().trim())
    .single();

  if (error || !data) return null;
  return mapSession(data as Record<string, unknown>);
}

/* ── Close session ── */
export async function closeSession(id: string): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from("tasting_sessions").update({ status: "CLOSED" }).eq("id", id);
}

/* ── Submit a tasting to a session (no auth required) ── */
export async function submitSessionTasting(
  sessionId: string,
  nickname: string,
  draft: Partial<WineTasting>
): Promise<boolean> {
  const aromaKeywords = (draft.aromaGroups ?? [])
    .flatMap((g) => g.selected ?? [])
    .slice(0, 3);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from("session_tastings").insert({
    session_id: sessionId,
    nickname: nickname || "Guest",
    wine_name: draft.wineName ?? "Unknown",
    wine_type: draft.wineType ?? "RED",
    rating: draft.rating ?? 3.0,
    comment: draft.comment ?? null,
    aroma_keywords: aromaKeywords,
  });

  if (error) { console.error("submitSessionTasting:", error.message); return false; }
  return true;
}

/* ── Load all tastings for a session ── */
export async function getSessionTastings(sessionId: string): Promise<SessionTasting[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("session_tastings")
    .select("*")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: false });

  if (error) { console.error("getSessionTastings:", error.message); return []; }

  return (data ?? []).map((r: Record<string, unknown>) => ({
    id: r.id as string,
    nickname: (r.nickname as string) || "Guest",
    wineName: r.wine_name as string,
    wineType: (r.wine_type as string) || "RED",
    rating: r.rating as number,
    comment: r.comment as string | undefined,
    aromaKeywords: (r.aroma_keywords as string[]) ?? [],
    createdAt: r.created_at as string,
  }));
}

function mapSession(r: Record<string, unknown>): SessionData {
  return {
    id: r.id as string,
    hostUserId: r.host_user_id as string,
    sessionCode: r.session_code as string,
    title: r.title as string,
    wines: (r.wines as SessionWineItem[]) ?? [],
    participantCount: (r.participant_count as number) ?? 1,
    status: (r.status as "ACTIVE" | "CLOSED") ?? "ACTIVE",
    createdAt: r.created_at as string,
  };
}
