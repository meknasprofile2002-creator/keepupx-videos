import type { Metadata } from "next";
import { EpisodeEditor, WriteEpisode } from "@/components/episode-editor";
import { ExportButton } from "@/components/series-tools";
import { getEntitlements, has, requireProfile } from "@/lib/auth";
import { getEpisode, getSeries, isGenerating, listCast, listEpisodes } from "@/lib/data";
import { creditsLeft } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/series/[id]/episodes/[n]">): Promise<Metadata> {
  const { id, n } = await params;
  return { title: `Épisode ${n} — ${(await getSeries(id)).title}` };
}

export default async function EpisodePage({ params }: PageProps<"/series/[id]/episodes/[n]">) {
  const { id, n } = await params;
  const profile = await requireProfile();
  const [series, episode, episodes, cast, e] = await Promise.all([
    getSeries(id), getEpisode(id, n), listEpisodes(id), listCast(profile.id, id), getEntitlements(profile.id)]);
  if (await isGenerating(profile.id, "episode", episode.id)) return <WriteEpisode key={episode.id} episode={episode} seriesId={id} seconds={series.episode_seconds} credits={creditsLeft(e)} running />;
  const skipped = episodes.some((x) => x.number < episode.number && !x.is_written);
  return episode.is_written ? (
    <EpisodeEditor key={episode.generated_at} episode={episode} seriesId={id} seconds={series.episode_seconds} cast={cast.map((c) => c.name)} credits={creditsLeft(e)}
      tools={<ExportButton id={id} episode={episode.number} canExport={has(e, "export")} />} />
  ) : <WriteEpisode key={episode.id} episode={episode} seriesId={id} seconds={series.episode_seconds} credits={creditsLeft(e)} skipped={skipped} />;
}
