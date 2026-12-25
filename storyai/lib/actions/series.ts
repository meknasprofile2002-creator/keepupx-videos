"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { run } from "@/lib/actions/result";
import { assertFeature, assertProfile } from "@/lib/auth";
import { AppError, dbError } from "@/lib/errors";
import { adminClient, userClient } from "@/lib/supabase/server";
import { beatSchema, tiktokSchema } from "@/lib/types";

const id = z.uuid();
const title = z.string().trim().min(1, "Le titre est obligatoire.").max(160);
const text = z.string().max(6000);

function parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) throw new AppError("INVALID");
  return result.data;
}

/** Écrit avec les droits de l’utilisateur : la base refuse toute ligne qui n’est pas à lui. */
async function updateOwn(table: "series" | "episodes" | "characters" | "scenes", rowId: string, values: object) {
  await assertProfile();
  const { data, error } = await (await userClient()).from(table).update(values).eq("id", parse(id, rowId)).select("id");
  if (error) throw dbError(error);
  if (!data.length) throw new AppError("NOT_FOUND");
}

const seriesInput = z.object({
  title, tone: z.string().max(300), logline: text, synopsis: text, arc_beginning: text, arc_middle: text, arc_end: text, visual_style: text,
});
export async function saveSeries(seriesId: string, input: z.infer<typeof seriesInput>) {
  return run(async () => {
    await updateOwn("series", seriesId, parse(seriesInput, input));
    revalidatePath(`/series/${seriesId}`, "layout");
  });
}

export async function setProject(seriesId: string, project: string) {
  return run(async () => {
    const profile = await assertProfile();
    const value = parse(z.string().trim().max(60), project);
    if (value) await assertFeature(profile.id, "projects");
    await updateOwn("series", seriesId, { project: value });
    revalidatePath("/dashboard");
  });
}

export async function deleteSeries(seriesId: string) {
  return run(async () => {
    await assertProfile();
    const { data, error } = await (await userClient()).from("series").delete().eq("id", parse(id, seriesId)).select("id");
    if (error) throw dbError(error);
    if (!data.length) throw new AppError("NOT_FOUND");
    revalidatePath("/dashboard");
  });
}

export async function duplicateSeries(seriesId: string) {
  return run(async () => {
    const profile = await assertProfile();
    const { data, error } = await adminClient().rpc("duplicate_series", { p_user: profile.id, p_series: parse(id, seriesId) });
    if (error) throw dbError(error);
    revalidatePath("/dashboard");
    return data as string;
  });
}

export async function addEpisode(seriesId: string, input: { title: string; outline: string }) {
  return run(async () => {
    const profile = await assertProfile();
    const value = parse(z.object({ title, outline: text }), input);
    const { data, error } = await adminClient().rpc("add_episode", {
      p_user: profile.id, p_series: parse(id, seriesId), p_title: value.title, p_outline: value.outline,
    });
    if (error) throw dbError(error);
    revalidatePath(`/series/${seriesId}`, "layout");
    return data as number;
  });
}

const episodeInput = z.object({
  title, outline: text, hook: text, cliffhanger: text, recap: text, beats: z.array(beatSchema).max(60),
});
export async function saveEpisode(episodeId: string, input: z.infer<typeof episodeInput>) {
  return run(async () => {
    await updateOwn("episodes", episodeId, parse(episodeInput, input));
    revalidatePath("/series/[id]", "layout");
  });
}

export async function saveTiktok(episodeId: string, input: z.infer<typeof tiktokSchema>) {
  return run(async () => {
    const profile = await assertProfile();
    await assertFeature(profile.id, "tiktok");
    await updateOwn("episodes", episodeId, { tiktok: parse(tiktokSchema, input) });
    revalidatePath("/series/[id]", "layout");
  });
}

const sceneInput = z.object({
  title: z.string().max(300), description: text, camera: text, sound: text, dialogue: text,
  seconds: z.number().int().min(1).max(120), image_prompt: text, video_prompt: text,
});
export async function saveScene(sceneId: string, input: z.infer<typeof sceneInput>) {
  return run(async () => {
    const profile = await assertProfile();
    await assertFeature(profile.id, "storyboard");
    await updateOwn("scenes", sceneId, parse(sceneInput, input));
    revalidatePath("/series/[id]", "layout");
  });
}

const characterInput = z.object({
  name: z.string().trim().min(1).max(80), role: z.string().max(300), appearance: text, clothing: text,
  personality: text, backstory: text, voice: text, visual_tag: text,
});
export type CharacterInput = z.infer<typeof characterInput>;

export async function saveCharacter(characterId: string, input: CharacterInput) {
  return run(async () => {
    const profile = await assertProfile();
    await assertFeature(profile.id, "characters");
    await updateOwn("characters", characterId, parse(characterInput, input));
    revalidatePath("/series/[id]", "layout");
  });
}

export async function createCharacter(seriesId: string, input: CharacterInput) {
  return run(async () => {
    const profile = await assertProfile();
    await assertFeature(profile.id, "characters");
    const db = await userClient();
    const { data: existing, error: listError } = await db.from("characters").select("position").eq("series_id", parse(id, seriesId));
    if (listError) throw dbError(listError);
    if (existing.length >= 20) throw new AppError("INVALID", "Vingt personnages au maximum par série.");
    const { error } = await db.from("characters").insert({
      ...parse(characterInput, input), series_id: seriesId, user_id: profile.id,
      position: Math.max(0, ...existing.map((c) => c.position)) + 1,
    });
    if (error) throw dbError(error);
    revalidatePath(`/series/${seriesId}`, "layout");
  });
}

export async function deleteCharacter(characterId: string) {
  return run(async () => {
    const profile = await assertProfile();
    await assertFeature(profile.id, "characters");
    const { data, error } = await (await userClient()).from("characters").delete().eq("id", parse(id, characterId)).select("id");
    if (error) throw dbError(error);
    if (!data.length) throw new AppError("NOT_FOUND");
    revalidatePath("/series/[id]", "layout");
  });
}

export async function moveCharacter(seriesId: string, characterId: string, direction: -1 | 1) {
  return run(async () => {
    const profile = await assertProfile();
    await assertFeature(profile.id, "characters");
    const db = await userClient();
    const { data, error } = await db.from("characters").select("id").eq("series_id", parse(id, seriesId)).order("position").order("created_at");
    if (error) throw dbError(error);
    const order = data.map((c) => c.id as string);
    const from = order.indexOf(characterId);
    const to = from + (direction === 1 ? 1 : -1);
    if (from < 0) throw new AppError("NOT_FOUND");
    if (to < 0 || to >= order.length) return;
    [order[from], order[to]] = [order[to]!, order[from]!];
    const results = await Promise.all(order.map((cid, i) => db.from("characters").update({ position: i + 1 }).eq("id", cid)));
    for (const r of results) if (r.error) throw dbError(r.error);
    revalidatePath(`/series/${seriesId}`, "layout");
  });
}
