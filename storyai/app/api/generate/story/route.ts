import { z } from "zod";
import { writeStory } from "@/lib/ai/writers";
import { assertProfile, getEntitlements } from "@/lib/auth";
import { AppError, dbError } from "@/lib/errors";
import { errorResponse, runGeneration } from "@/lib/generation";
import { readBody } from "@/lib/http";
import { adminClient } from "@/lib/supabase/server";
import { DURATIONS, GENRES } from "@/lib/types";

export const maxDuration = 300;

const body = z.object({
  idea: z.string().trim().max(2000),
  genre: z.enum(GENRES),
  tone: z.string().trim().max(200),
  episodes: z.number().int().min(1).max(60),
  seconds: z.number().refine((n) => (DURATIONS as readonly number[]).includes(n)),
});

export async function POST(request: Request) {
  try {
    const profile = await assertProfile();
    const input = await readBody(request, body);
    const { plan } = await getEntitlements(profile.id);
    if (input.episodes > plan.max_episodes_per_series) throw new AppError("EPISODES_LIMIT");

    return await runGeneration(profile.id, "story", "new", async (onProgress) => {
      const { data, usage } = await writeStory(input, onProgress);
      const { characters, episodes, ...series } = data;
      const { data: id, error } = await adminClient().rpc("create_series", {
        p_user: profile.id,
        p_series: { ...series, genre: input.genre, idea: input.idea, tone: input.tone, episode_seconds: input.seconds },
        p_characters: characters,
        p_episodes: episodes,
      });
      if (error) throw dbError(error);
      return { usage, payload: { seriesId: id } };
    });
  } catch (error) {
    return errorResponse(error);
  }
}
