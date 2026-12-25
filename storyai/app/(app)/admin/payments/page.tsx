import { Badge } from "@/components/ui/kit";
import { requireAdmin, STATUS_LABELS } from "@/lib/admin";
import { dbError } from "@/lib/errors";
import { day, euros } from "@/lib/format";
import { adminClient } from "@/lib/supabase/server";

type Owner = { profiles: { email: string } | null };

export default async function Payments() {
  await requireAdmin();
  const db = adminClient();
  const [subs, payments, log] = await Promise.all([
    db.from("subscriptions").select("*,profiles(email)").order("created_at", { ascending: false }).limit(200),
    db.from("payments").select("*,profiles(email)").order("paid_at", { ascending: false }).limit(200),
    db.from("admin_log").select("id,action,details,created_at,admin:profiles!admin_log_admin_id_fkey(email),target:profiles!admin_log_target_user_fkey(email)").order("id", { ascending: false }).limit(50),
  ]);
  for (const r of [subs, payments, log]) if (r.error) throw dbError(r.error);
  const table = "w-full min-w-[640px] text-left text-[15px]", cell = "px-4 py-3";
  const head = (cols: string[]) => <thead className="text-sm text-mute"><tr className="border-b border-line">{cols.map((c) => <th key={c} className="px-4 py-3 font-medium">{c}</th>)}</tr></thead>;
  const none = (n: number, text: string) => <tr><td colSpan={n} className="px-4 py-6 text-soft">{text}</td></tr>;
  const entries = log.data as unknown as { id: number; action: string; details: Record<string, unknown>; created_at: string; admin: { email: string } | null; target: { email: string } | null }[];
  return (
    <div className="space-y-12">
      <section><h2 className="mb-4 text-xl">Abonnements</h2><div className="panel overflow-x-auto"><table className={table}>{head(["Compte", "Offre", "Statut", "Prix", "Échéance"])}
        <tbody className="divide-y divide-line">{subs.data!.map((s) => <tr key={s.user_id}><td className={cell}>{(s as Owner).profiles?.email}</td><td className={`${cell} capitalize`}>{s.plan_id}</td>
          <td className={cell}><Badge tone={s.status === "active" || s.status === "trialing" ? (s.cancel_at_period_end ? "warn" : "good") : s.status === "canceled" ? "plain" : "bad"}>{s.cancel_at_period_end && s.status === "active" ? "Résiliation programmée" : (STATUS_LABELS[s.status] ?? s.status)}</Badge></td>
          <td className={`${cell} tabular-nums`}>{euros(s.price_cents)}</td><td className={cell}>{s.current_period_end ? day(s.current_period_end) : "—"}</td></tr>)}{!subs.data!.length && none(5, "Aucun abonnement pour le moment.")}</tbody></table></div></section>
      <section><h2 className="mb-4 text-xl">Paiements</h2><div className="panel overflow-x-auto"><table className={table}>{head(["Date", "Compte", "Montant", "Remboursé"])}
        <tbody className="divide-y divide-line">{payments.data!.map((p) => <tr key={p.stripe_invoice_id}><td className={cell}>{day(p.paid_at)}</td><td className={cell}>{(p as Owner).profiles?.email ?? "Compte supprimé"}</td><td className={`${cell} tabular-nums`}>{euros(p.amount_cents)}</td><td className={`${cell} tabular-nums`}>{p.refunded_cents ? euros(p.refunded_cents) : "—"}</td></tr>)}{!payments.data!.length && none(4, "Aucun paiement pour le moment.")}</tbody></table></div></section>
      <section><h2 className="mb-4 text-xl">Journal d’administration</h2><div className="panel overflow-x-auto"><table className={table}>{head(["Date", "Administrateur", "Action", "Compte", "Détails"])}
        <tbody className="divide-y divide-line">{entries.map((l) => <tr key={l.id}><td className={cell}>{day(l.created_at)}</td><td className={cell}>{l.admin?.email ?? "—"}</td><td className={cell}>{l.action}</td><td className={cell}>{l.target?.email ?? "—"}</td><td className={`${cell} max-w-xs truncate text-sm text-mute`}>{Object.entries(l.details).filter(([, v]) => v !== "").map(([k, v]) => `${k} : ${String(v)}`).join(", ")}</td></tr>)}{!entries.length && none(5, "Aucune action enregistrée.")}</tbody></table></div></section>
    </div>
  );
}
