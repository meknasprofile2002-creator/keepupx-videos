import type { Metadata } from "next";
import { Storyboard } from "@/components/storyboard";
import { ButtonLink, Locked } from "@/components/ui/kit";
import { Waiting } from "@/components/use-generation";
import { getEntitlements, has, requireProfile } from "@/lib/auth";
import { getEpisode, getSeries, isGenerating, listScenes } from "@/lib/data";

export const metadata: Metadata = { title: "Storyboard" };

export default async function StoryboardPage({ params }: PageProps<"/series/[id]/episodes/[n]/storyboard">) {
  const { id, n } = await params;
  const profile = await requireProfile();
  const [series, episode, e] = await Promise.all([getSeries(id), getEpisode(id, n), getEntitlements(profile.id)]);
  if (!has(e, "storyboard")) return <Locked title="Passe du script aux plans" plan="Creator">Le storyboard découpe l’épisode en plans : image, caméra, ambiance sonore, dialogue et durée. L’offre Pro y ajoute les prompts d’image et de vidéo.</Locked>;
  if (!episode.is_written) return <div className="panel p-8"><p className="text-soft">Le storyboard se construit à partir du script. Écris d’abord l’épisode.</p><ButtonLink href={`/series/${id}/episodes/${n}`} className="mt-5">Aller au script</ButtonLink></div>;
  const [scenes, busy] = await Promise.all([listScenes(episode.id), isGenerating(profile.id, "assist", `storyboard:${episode.id}`)]);
  return <Storyboard key={episode.id} seriesId={id} number={episode.number} scenes={scenes} seconds={series.episode_seconds} withPrompts={has(e, "media_prompts")} busy={busy} waiting={<Waiting />} />;
}
