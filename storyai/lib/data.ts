import "server-only";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import { dbError } from "@/lib/errors";
import { adminClient, userClient } from "@/lib/supabase/server";
import { beatSchema, tiktokSchema, type Character, type Episode, type Plan, type Scene, type Series, type Subscription } from "@/lib/types";

const uuid = z.uuid();
const beats = z.array(beatSchema).catch([]);
const tiktok = tiktokSchema.nullable().catch(null);

/** L’utilisateur peut écrire son JSON via l’API Supabase : on revalide à la lecture. */
const toEpisode = (row: Episode): Episode => ({ ...row, beats: beats.parse(row.beats), tiktok: tiktok.parse(row.tiktok) });

export async function getPlans(): Promise<Plan[]> {
  await connection(); // lu à chaque requête : les tarifs changent depuis l’administration
  const { data, error } = await adminClient().from("plans")
    .select("id,name,tagline,price_cents,currency,max_series,max_episodes_month,max_stories_month,max_assists_month,max_episodes_per_series,features,is_active,sort")
    .order("sort");
  if (error) throw dbError(error);
  return data as Plan[];
}

export type SeriesCard = Pick<Series, "id" | "title" | "genre" | "logline" | "project" | "updated_at"> & { total: number; written: number };

export async function listSeries(): Promise<SeriesCard[]> {
  const { data, error } = await (await userClient()).from("series")
    .select("id,title,genre,logline,project,updated_at,episodes(is_written)").order("updated_at", { ascending: false });
  if (error) throw dbError(error);
  return data.map(({ episodes, ...s }) => ({
    ...s, total: episodes.length, written: episodes.filter((e) => e.is_written).length,
  })) as SeriesCard[];
}

/** Série de l’utilisateur connecté, ou 404. */
export async function getSeries(id: string): Promise<Series> {
  if (!uuid.safeParse(id).success) notFound();
  const { data, error } = await (await userClient()).from("series").select("*").eq("id", id).maybeSingle();
  if (error) throw dbError(error);
  if (!data) notFound();
  return data;
}

export async function listEpisodes(seriesId: string): Promise<Episode[]> {
  const { data, error } = await (await userClient()).from("episodes").select("*").eq("series_id", seriesId).order("number");
  if (error) throw dbError(error);
  return (data as Episode[]).map(toEpisode);
}

export async function getEpisode(seriesId: string, number: string): Promise<Episode> {
  const n = Number(number);
  if (!Number.isInteger(n) || n < 1 || n > 1000) notFound();
  const { data, error } = await (await userClient()).from("episodes").select("*")
    .eq("series_id", seriesId).eq("number", n).maybeSingle();
  if (error) throw dbError(error);
  if (!data) notFound();
  return toEpisode(data);
}

/** Vide si l’offre n’inclut pas les fiches (règle RLS). */
export async function listCharacters(seriesId: string): Promise<Character[]> {
  const { data, error } = await (await userClient()).from("characters").select("*")
    .eq("series_id", seriesId).order("position").order("created_at");
  if (error) throw dbError(error);
  return data;
}

/** Aperçu commun à toutes les offres : nom et rôle seulement. */
export async function listCast(userId: string, seriesId: string): Promise<Pick<Character, "id" | "name" | "role">[]> {
  const { data, error } = await adminClient().from("characters").select("id,name,role")
    .eq("series_id", seriesId).eq("user_id", userId).order("position").order("created_at");
  if (error) throw dbError(error);
  return data;
}

export async function listScenes(episodeId: string): Promise<Scene[]> {
  const { data, error } = await (await userClient()).from("scenes").select("*").eq("episode_id", episodeId).order("position");
  if (error) throw dbError(error);
  return data;
}

export async function getSubscription(userId: string): Promise<Subscription | null> {
  const { data, error } = await adminClient().from("subscriptions").select("*").eq("user_id", userId).maybeSingle();
  if (error) throw dbError(error);
  return data;
}

/** Une génération est-elle en cours pour cet élément (autre onglet, page rechargée) ? */
export async function isGenerating(userId: string, kind: "episode" | "assist", subject: string): Promise<boolean> {
  const { count } = await adminClient().from("usage_events").select("id", { count: "exact", head: true })
    .eq("user_id", userId).eq("kind", kind).eq("subject", subject).eq("status", "reserved")
    .gt("created_at", new Date(Date.now() - 15 * 60_000).toISOString());
  return (count ?? 0) > 0;
}

/** Contexte complet d’une série pour l’IA, toujours filtré par propriétaire. */
export async function loadForWriting(userId: string, seriesId: string) {
  const db = adminClient();
  const [series, characters, episodes] = await Promise.all([
    db.from("series").select("*").eq("id", seriesId).eq("user_id", userId).maybeSingle(),
    db.from("characters").select("*").eq("series_id", seriesId).eq("user_id", userId).order("position").order("created_at"),
    db.from("episodes").select("*").eq("series_id", seriesId).eq("user_id", userId).order("number"),
  ]);
  for (const r of [series, characters, episodes]) if (r.error) throw dbError(r.error);
  return {
    series: series.data as Series | null,
    characters: (characters.data ?? []) as Character[],
    episodes: ((episodes.data ?? []) as Episode[]).map(toEpisode),
  };
}
