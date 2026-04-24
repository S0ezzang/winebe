import { supabase } from "./supabase";

export interface SessionWineItem {
  id: string;
  name: string;
  vintage?: number;
  order: number;
}

export interface SessionTasting {
  id: string;
  userId: string;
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
  return code; // e.g. SS-A3K7
}

export async function createSession(payload: {
  title: string;
  wines: SessionWineItem[];
  hostUserId: string;
}): Promise<SessionData | null> {
  const code = generateCode();
  const { data, error } = await supabase
    .from("tasting_sessions")
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .insert({
      host_user_id: payload.hostUserId,
      session_code: code,
      title: payload.title,
      wines: payload.wines as unknown as any,
      participant_count: 1,
      status: "ACTIVE",
    } as any)
    .select()
    .single();

  if (error) { console.error("createSession:", error); return null; }
  return mapSession(data as Record<string, unknown>);
}

export async function findSession(code: string): Promise<SessionData | null> {
  const { data, error } = await supabase
    .from("tasting_sessions")
    .select("*")
    .eq("session_code", code.toUpperCase().trim())
    .single();

  if (error || !data) return null;
  return mapSession(data as Record<string, unknown>);
}

export async function closeSession(id: string): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;
  await db.from("tasting_sessions").update({ status: "CLOSED" }).eq("id", id);
}

export async function getSessionTastings(sessionId: string): Promise<SessionTasting[]> {
  const { data } = await supabase
    .from("wine_tastings")
    .select("id, user_id, wine_name, wine_type, rating, comment, aroma_groups, created_at")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: false });

  return (data ?? []).map((r: Record<string, unknown>) => ({
    id: r.id as string,
    userId: r.user_id as string,
    nickname: `Guest ${(r.user_id as string).slice(0, 4)}`,
    wineName: r.wine_name as string,
    wineType: r.wine_type as string,
    rating: r.rating as number,
    comment: r.comment as string | undefined,
    aromaKeywords: extractAromaKeywords(r.aroma_groups),
    createdAt: r.created_at as string,
  }));
}

function extractAromaKeywords(aromaGroups: unknown): string[] {
  if (!Array.isArray(aromaGroups)) return [];
  return (aromaGroups as Array<{ selected?: string[] }>)
    .flatMap((g) => g.selected ?? [])
    .slice(0, 3);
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
