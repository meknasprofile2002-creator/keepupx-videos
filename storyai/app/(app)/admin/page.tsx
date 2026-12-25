import { DailyBars } from "@/components/admin-chart";
import { requireAdmin } from "@/lib/admin";
import { getPlans } from "@/lib/data";
import { dbError } from "@/lib/errors";
import { count, euros } from "@/lib/format";
import { adminClient } from "@/lib/supabase/server";

type Stats = {
  users: number; users_30d: number; suspended: number; subscribers: number; past_due: number; mrr_cents: number; revenue_month_cents: number;
  revenue_total_cents: number; series: number; episodes_month: number; tokens_month: { input: number; output: number };
  by_plan: Record<string, number>; daily: { day: string; signups: number; episodes: number; revenue_cents: number }[];
};

export default async function Admin() {
  await requireAdmin();
  const [{ data, error }, plans] = await Promise.all([adminClient().rpc("admin_stats"), getPlans()]);
  if (error) throw dbError(error);
  const s = data as Stats;
  const nf = new Intl.NumberFormat("fr-FR");
  const tiles = [
    ["Revenu mensuel récurrent", euros(s.mrr_cents), "abonnements actifs, hors résiliations programmées"],
    ["Encaissé ce mois-ci", euros(s.revenue_month_cents), `${euros(s.revenue_total_cents)} depuis le début, remboursements déduits`],
    ["Abonnés", nf.format(s.subscribers), s.past_due ? `${count(s.past_due, "paiement")} en échec` : "aucun paiement en échec"],
    ["Inscrits", nf.format(s.users), `${count(s.users_30d, "nouveau", "nouveaux")} en 30 jours, ${count(s.suspended, "suspendu")}`],
    ["Épisodes ce mois-ci", nf.format(s.episodes_month), `${count(s.series, "série")} au total`],
    ["Tokens IA ce mois-ci", nf.format(s.tokens_month.input + s.tokens_month.output), `${nf.format(s.tokens_month.output)} en sortie, les plus chers`],
  ];
  return (
    <>
      <dl className="mb-10 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map(([label, value, note]) => <div key={label} className="bg-panel p-5"><dt className="text-sm text-soft">{label}</dt><dd><span className="mt-1 block text-3xl font-semibold">{value}</span><span className="text-sm text-mute">{note}</span></dd></div>)}
      </dl>
      <h2 className="mb-4 text-xl">30 derniers jours</h2>
      <div className="grid gap-4 lg:grid-cols-3">
        <DailyBars title="Inscriptions" data={s.daily.map((d) => ({ day: d.day, value: d.signups }))} />
        <DailyBars title="Épisodes écrits" data={s.daily.map((d) => ({ day: d.day, value: d.episodes }))} />
        <DailyBars title="Revenus" unit="euros" data={s.daily.map((d) => ({ day: d.day, value: d.revenue_cents }))} />
      </div>
      <h2 className="mb-4 mt-10 text-xl">Comptes par offre</h2>
      <ul className="panel divide-y divide-line">
        {plans.map((p) => { const n = p.id === "free" ? s.users - s.subscribers : (s.by_plan[p.id] ?? 0); return <li key={p.id} className="flex justify-between px-5 py-3"><span>{p.name}</span><span className="tabular-nums text-soft">{n}</span></li>; })}
      </ul>
    </>
  );
}
