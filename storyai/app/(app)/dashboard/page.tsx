import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SeriesGrid } from "@/components/series-grid";
import { ButtonLink, Meter, PageHead } from "@/components/ui/kit";
import { getEntitlements, has, requireProfile } from "@/lib/auth";
import { getSubscription, listSeries } from "@/lib/data";
import { count, creditsLeft, day } from "@/lib/format";

export const metadata: Metadata = { title: "Mes séries" };

export default async function Dashboard() {
  const profile = await requireProfile();
  const [e, series, subscription] = await Promise.all([getEntitlements(profile.id), listSeries(), getSubscription(profile.id)]);
  const stats = [
    { label: "Séries", value: e.series_count, note: e.plan.max_series === null ? "sans limite" : `sur ${e.plan.max_series}`, used: e.series_count, max: e.plan.max_series },
    { label: "Épisodes générés", value: e.episodes_total, note: "depuis le début", used: 0, max: null },
    { label: "Crédits restants", value: creditsLeft(e), note: `1 crédit = 1 épisode${e.bonus_credits ? `, dont ${count(e.bonus_credits, "offert")}` : ""}`, used: e.episodes_used, max: e.plan.max_episodes_month },
  ];
  return (
    <>
      <PageHead title={profile.display_name ? `Bonjour ${profile.display_name}` : "Mes séries"}>
        <ButtonLink href="/series/new"><Plus className="size-4" />Créer une nouvelle série</ButtonLink>
      </PageHead>

      {subscription?.status === "past_due" && (
        <p className="mb-6 rounded-lg border border-warn/40 px-4 py-3 text-[15px]">
          Ton dernier paiement a échoué : ton compte est revenu aux limites Free. <Link href="/billing" className="font-medium text-warn underline underline-offset-4">Mettre à jour ma carte</Link>
        </p>
      )}

      <section aria-label="Mon activité" className="panel mb-10 grid grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`flex flex-col border-line p-5 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""} ${i > 0 ? "lg:border-l" : ""}`}>
            <p className="text-sm text-soft">{s.label}</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">{s.value}</p>
            <p className="mb-3 text-sm text-mute">{s.note}</p>
            {s.max !== null && <div className="mt-auto"><Meter value={s.used} max={s.max} label={`${s.label} : utilisation`} /></div>}
          </div>
        ))}
        <div className="flex flex-col border-l border-t border-line p-5 lg:border-t-0">
          <p className="text-sm text-soft">Abonnement</p>
          <p className="mt-1 text-3xl font-semibold">{e.plan.name}</p>
          <p className="text-sm text-mute">Remise à zéro le {day(e.resets_at)}</p>
          <Link href="/billing" className="mt-auto pt-2 text-sm font-medium text-violet-lit hover:underline">Gérer mon offre</Link>
        </div>
      </section>

      {series.length ? (
        <SeriesGrid series={series} canGroup={has(e, "projects")} canExport={has(e, "export")} />
      ) : (
        <section className="panel p-8 md:p-12">
          <h2 className="text-2xl">Ta première série commence par une phrase</h2>
          <p className="mt-2 max-w-xl text-soft">Écris une idée, même vague. StoryAI en tire les personnages, l’intrigue et le plan des épisodes. Tu gardes la main sur tout.</p>
          <ButtonLink href="/series/new" className="mt-6">Créer ma première série</ButtonLink>
        </section>
      )}
    </>
  );
}
