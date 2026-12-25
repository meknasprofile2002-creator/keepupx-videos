import type { Metadata } from "next";
import { ChoosePlan, PortalButton } from "@/components/billing-buttons";
import { PlanCards } from "@/components/plans";
import { Badge, Meter, PageHead } from "@/components/ui/kit";
import { getEntitlements, requireProfile } from "@/lib/auth";
import { getPlans, getSubscription } from "@/lib/data";
import { day, euros } from "@/lib/format";
import { LIVE_STATUSES } from "@/lib/stripe/billing";

export const metadata: Metadata = { title: "Abonnement" };

export default async function Billing({ searchParams }: PageProps<"/billing">) {
  const profile = await requireProfile();
  const [e, sub, plans, query] = await Promise.all([getEntitlements(profile.id), getSubscription(profile.id), getPlans(), searchParams]);
  const live = sub && LIVE_STATUSES.includes(sub.status);
  const usage = [
    { label: "Épisodes ce mois-ci", used: e.episodes_used, max: e.plan.max_episodes_month },
    { label: "Séries", used: e.series_count, max: e.plan.max_series },
    { label: "Storyboards et aides TikTok ce mois-ci", used: e.assists_used, max: e.plan.max_assists_month },
  ];
  return (
    <>
      <PageHead title="Abonnement">{profile.stripe_customer_id && <PortalButton />}</PageHead>
      {query.ok === "1" && <p role="status" className="mb-6 rounded-lg border border-good/40 px-4 py-3">Ton offre {e.plan.name} est à jour. Bonne écriture !</p>}
      {query.wait === "1" && <p role="status" className="mb-6 rounded-lg border border-warn/40 px-4 py-3">Stripe n’a pas encore confirmé le changement. Recharge cette page dans une minute.</p>}

      <section className="panel mb-12 grid gap-8 p-6 md:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="text-sm text-soft">Offre actuelle</p>
          <p className="mt-1 text-3xl font-semibold">{e.plan.name}</p>
          {live ? (
            <div className="mt-3 space-y-2 text-[15px] text-soft">
              {sub.status === "past_due" || sub.status === "unpaid" ? <Badge tone="bad">Paiement en échec</Badge> : sub.cancel_at_period_end ? <Badge tone="warn">Résiliation programmée</Badge> : <Badge tone="good">Actif</Badge>}
              <p>{euros(sub.price_cents)} par mois.{sub.current_period_end && (sub.cancel_at_period_end ? ` Accès jusqu’au ${day(sub.current_period_end)}.` : ` Prochaine échéance le ${day(sub.current_period_end)}.`)}</p>
              {(sub.status === "past_due" || sub.status === "unpaid") && <p>Mets ta carte à jour pour retrouver ton offre.</p>}
            </div>
          ) : <p className="mt-2 text-[15px] text-soft">Aucun prélèvement.</p>}
        </div>
        <div className="space-y-5">
          {usage.map((u) => (
            <div key={u.label}>
              <div className="mb-2 flex justify-between gap-4 text-[15px]"><span className="text-soft">{u.label}</span><span className="shrink-0 tabular-nums">{u.max === null ? `${u.used}, sans limite` : `${u.used} / ${u.max}`}</span></div>
              {u.max !== null && <Meter value={u.used} max={u.max} label={u.label} />}
            </div>
          ))}
          <p className="text-sm text-mute">Compteurs mensuels remis à zéro le {day(e.resets_at)}.{e.bonus_credits > 0 && ` Tu as aussi ${e.bonus_credits} épisode(s) offert(s), sans date limite.`}</p>
        </div>
      </section>

      <h2 className="mb-5 text-2xl">Changer d’offre</h2>
      <PlanCards plans={plans.filter((p) => p.is_active || p.id === e.plan.id)} current={e.plan.id} action={(p) =>
        p.id === "free" ? (live ? <PortalButton>Résilier dans Stripe</PortalButton> : null) : <ChoosePlan planId={p.id}>{`Choisir ${p.name}`}</ChoosePlan>} />
    </>
  );
}
