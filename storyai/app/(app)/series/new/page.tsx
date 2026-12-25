import type { Metadata } from "next";
import { NewSeries } from "@/components/new-series";
import { ButtonLink, PageHead } from "@/components/ui/kit";
import { getEntitlements, requireProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Nouvelle série" };

export default async function NewSeriesPage() {
  const profile = await requireProfile();
  const e = await getEntitlements(profile.id);
  const full = e.plan.max_series !== null && e.series_count >= e.plan.max_series;
  const spent = e.stories_used >= e.plan.max_stories_month;
  return (
    <>
      <PageHead title="Nouvelle série" sub="Donne une idée et un genre. StoryAI écrit les personnages, l’intrigue et le plan de la saison. Cette étape ne consomme pas de crédit d’épisode." />
      {full || spent ? (
        <div className="panel p-6 md:p-8">
          <h2 className="text-2xl">{full ? "Ton offre est complète" : "Limite de créations atteinte ce mois-ci"}</h2>
          <p className="mt-2 max-w-xl text-soft">{full
            ? `L’offre ${e.plan.name} permet ${e.plan.max_series} série${e.plan.max_series! > 1 ? "s" : ""}. Supprime une série pour en créer une autre, ou change d’offre.`
            : `L’offre ${e.plan.name} permet ${e.plan.max_stories_month} créations de séries par mois.`}</p>
          <div className="mt-6 flex flex-wrap gap-2"><ButtonLink href="/billing">Voir les offres</ButtonLink><ButtonLink href="/dashboard" tone="secondary">Mes séries</ButtonLink></div>
        </div>
      ) : <NewSeries maxEpisodes={e.plan.max_episodes_per_series} />}
    </>
  );
}
