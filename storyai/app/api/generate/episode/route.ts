import { z } from "zod";
import { writeEpisode } from "@/lib/ai/writers";
import { assertProfile } from "@/lib/auth";
import { loadForWriting } from "@/lib/data";
import { AppError, dbError } from "@/lib/errors";
import { errorResponse, runGeneration } from "@/lib/generation";
import { readBody } from "@/lib/http";
import { adminClient } from "@/lib/supabase/server";

export const maxDuration = 300;

const body = z.object({ seriesId: z.uuid(), number: z.number().int().positive(), note: z.string().trim().max(1000).default("") });

export async function POST(request: Request) {
  try {
    const profile = await assertProfile();
    const { seriesId, number, note } = await readBody(request, body);
    const { series, characters, episodes } = await loadForWriting(profile.id, seriesId);
    const target = episodes.find((e) => e.number === number);
    if (!series || !target) throw new AppError("NOT_FOUND");

    return await runGeneration(profile.id, "episode", target.id, async (onProgress) => {
      const { data, usage } = await writeEpisode({ series, characters, episodes, target, note }, onProgress);
      const db = adminClient();
      const saved = await db.from("episodes").update({
        ...data, title: data.title.trim().slice(0, 160) || target.title,
        is_written: true, generated_at: new Date().toISOString(), tiktok: null,
      }).eq("id", target.id).eq("user_id", profile.id).select("id");
      if (saved.error) throw dbError(saved.error);
      if (!saved.data.length) throw new AppError("NOT_FOUND");
      // Un nouveau script périme l’ancien storyboard.
      const cleared = await db.from("scenes").delete().eq("episode_id", target.id).eq("user_id", profile.id);
      if (cleared.error) throw dbError(cleared.error);
      await db.from("series").update({ updated_at: new Date().toISOString() }).eq("id", series.id);
      return { usage, payload: {} };
    });
  } catch (error) {
    return errorResponse(error);
  }
}
