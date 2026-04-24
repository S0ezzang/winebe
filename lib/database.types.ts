export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      wine_tastings: {
        Row: {
          id: string;
          user_id: string;
          wine_type: string;
          tasting_mode: string;
          wine_name: string;
          vintage: number | null;
          grape: string | null;
          region: string | null;
          serving_type: string | null;
          rating: number;
          aroma_groups: Json;
          palate: Json | null;
          structure: Json | null;
          finish: Json | null;
          overall_impression: string | null;
          top3_features: string[];
          food_pairing: string[];
          comment: string | null;
          rebuy: boolean | null;
          photo_url: string | null;
          style_type: string;
          image_url: string | null;
          session_id: string | null;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["wine_tastings"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["wine_tastings"]["Insert"]>;
      };
      tasting_sessions: {
        Row: {
          id: string;
          host_user_id: string;
          session_code: string;
          title: string;
          wines: Json;
          participant_count: number;
          status: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["tasting_sessions"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["tasting_sessions"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
