import { z } from "zod";
import { writeStoryboard } from "@/lib/ai/writers";
import { assertFeature, assertProfile, has } from "@/lib/auth";
import { loadForWriting } from "@/lib/data";
import { AppError, dbError } from "@/lib/errors";
import { errorResponse, runGeneration } from "@/lib/generation";
import { readBody } from "@/lib/http";
import { adminClient } from "@/lib/supabase/server";

export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const profile = await assertProfile();
    const { seriesId, number } = await readBody(request, z.object({ seriesId: z.uuid(), number: z.number().int().positive() }));
    const entitlements = await assertFeature(profile.id, "storyboard");
    const { series, characters, episodes } = await loadForWriting(profile.id, seriesId);
    const episode = episodes.find((e) => e.number === number);
    if (!series || !episode?.is_written) throw new AppError("NOT_FOUND");

    return await runGeneration(profile.id, "assist", `storyboard:${episode.id}`, async (onProgress) => {
      const { data, usage } = await writeStoryboard(
        { series, characters, episode, withPrompts: has(entitlements, "media_prompts") }, onProgress);
      const { error } = await adminClient().rpc("replace_scenes", { p_user: profile.id, p_episode: episode.id, p_scenes: data });
      if (error) throw dbError(error);
      return { usage, payload: {} };
    });
  } catch (error) {
    return errorResponse(error);
  }
}
