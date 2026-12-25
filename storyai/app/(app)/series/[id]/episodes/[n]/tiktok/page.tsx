import type { Metadata } from "next";
import { TiktokAssistant } from "@/components/tiktok";
import { ButtonLink, Locked } from "@/components/ui/kit";
import { Waiting } from "@/components/use-generation";
import { getEntitlements, has, requireProfile } from "@/lib/auth";
import { getEpisode, isGenerating } from "@/lib/data";

export const metadata: Metadata = { title: "Assistant TikTok" };

export default async function TiktokPage({ params }: PageProps<"/series/[id]/episodes/[n]/tiktok">) {
  const { id, n } = await params;
  const profile = await requireProfile();
  const [episode, e] = await Promise.all([getEpisode(id, n), getEntitlements(profile.id)]);
  if (!has(e, "tiktok")) return <Locked title="Prépare ta publication" plan="Creator">Description, hashtags et titres à l’écran, écrits à partir de ton script. L’offre Pro y ajoute des accroches alternatives, des conseils de rythme et de durée, et des variantes de cliffhanger.</Locked>;
  if (!episode.is_written) return <div className="panel p-8"><p className="text-soft">L’assistant travaille à partir du script. Écris d’abord l’épisode.</p><ButtonLink href={`/series/${id}/episodes/${n}`} className="mt-5">Aller au script</ButtonLink></div>;
  const busy = await isGenerating(profile.id, "assist", `tiktok:${episode.id}`);
  return <TiktokAssistant key={JSON.stringify(episode.tiktok)} seriesId={id} episodeId={episode.id} number={episode.number} data={episode.tiktok} advanced={has(e, "tiktok_advanced")} busy={busy} waiting={<Waiting />} />;
}
