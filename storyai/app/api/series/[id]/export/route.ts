import { z } from "zod";
import { assertFeature, assertProfile } from "@/lib/auth";
import { loadForWriting } from "@/lib/data";
import { AppError, dbError } from "@/lib/errors";
import { fileName, toMarkdown, toText } from "@/lib/export";
import { errorResponse } from "@/lib/generation";
import { adminClient } from "@/lib/supabase/server";
import type { Scene } from "@/lib/types";

const TYPES = { md: "text/markdown", txt: "text/plain", json: "application/json" } as const;

export async function GET(request: Request, { params }: RouteContext<"/api/series/[id]/export">) {
  try {
    const profile = await assertProfile();
    await assertFeature(profile.id, "export");
    const query = new URL(request.url).searchParams;
    const input = z.object({
      id: z.uuid(), format: z.enum(["md", "txt", "json"]), episode: z.coerce.number().int().positive().optional(),
    }).safeParse({ id: (await params).id, format: query.get("format") ?? "md", episode: query.get("episode") ?? undefined });
    if (!input.success) throw new AppError("INVALID");
    const { id, format, episode } = input.data;

    const { series, characters, episodes } = await loadForWriting(profile.id, id);
    const selected = episode ? episodes.filter((e) => e.number === episode) : episodes;
    if (!series || (episode && !selected.length)) throw new AppError("NOT_FOUND");
    const scenes = await adminClient().from("scenes").select("*").eq("user_id", profile.id)
      .in("episode_id", selected.map((e) => e.id)).order("position");
    if (scenes.error) throw dbError(scenes.error);

    const data = {
      series, characters,
      episodes: selected.map((e) => ({ ...e, scenes: (scenes.data as Scene[]).filter((s) => s.episode_id === e.id) })),
    };
    const content = format === "json" ? JSON.stringify(data, null, 2) : format === "txt" ? toText(data) : toMarkdown(data);
    const name = `${fileName(series.title)}${episode ? `-ep${episode}` : ""}.${format}`;
    return new Response(content, {
      headers: { "Content-Type": `${TYPES[format]}; charset=utf-8`, "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
