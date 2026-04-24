import ViewShot from "react-native-view-shot";
import { supabase } from "./supabase";

export async function captureAndUpload(
  ref: React.RefObject<ViewShot | null>,
  userId: string,
  tastingId: string
): Promise<string | null> {
  try {
    const uri = await (ref.current as ViewShot | null)?.capture?.();
    if (!uri) throw new Error("Capture failed");

    const response = await fetch(uri);
    const blob = await response.blob();

    const path = `${userId}/${tastingId}.png`;
    const { error } = await supabase.storage
      .from("tasting-images")
      .upload(path, blob, { contentType: "image/png", upsert: true });

    if (error) throw error;

    const { data } = supabase.storage
      .from("tasting-images")
      .getPublicUrl(path);

    return data.publicUrl;
  } catch (err) {
    console.error("Image upload failed:", err);
    return null;
  }
}

export async function saveTasting(
  tasting: Record<string, unknown>
): Promise<string | null> {
  const { data, error } = await supabase
    .from("wine_tastings")
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .insert(tasting as any)
    .select("id")
    .single();

  if (error) {
    console.error("Save tasting failed:", error);
    return null;
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any)?.id ?? null;
}
