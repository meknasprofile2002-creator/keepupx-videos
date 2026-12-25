"use client";
import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Badge, Button, Field } from "@/components/ui/kit";
import { useAction } from "@/components/ui/use-action";
import { adjustCredits, savePlan, setSuspended, syncStripe } from "@/lib/actions/admin";
import { FEATURE_LABELS, type Feature, type Plan } from "@/lib/types";

export function UserActions({ id, email, suspended, self }: { id: string; email: string; suspended: boolean; self: boolean }) {
  const { act, pending } = useAction();
  const [open, setOpen] = useState<"credits" | "suspend" | null>(null);
  const [delta, setDelta] = useState("5");
  const [reason, setReason] = useState("");
  const close = () => { setOpen(null); setReason(""); };
  return (
    <div className="flex justify-end gap-2">
      <Button size="sm" tone="secondary" onClick={() => setOpen("credits")}>Crédits</Button>
      {!self && <Button size="sm" tone={suspended ? "secondary" : "danger"} onClick={() => setOpen("suspend")}>{suspended ? "Réactiver" : "Suspendre"}</Button>}
      <Dialog open={open === "credits"} onClose={close} title="Ajuster les crédits offerts">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); act(() => adjustCredits(id, Number(delta), reason), close, "Crédits mis à jour"); }}>
          <p className="text-soft">{email}</p>
          <Field label="Épisodes à ajouter ou à retirer" hint="Un nombre négatif retire des crédits. Ils s’utilisent après le quota du mois."><input className="field" type="number" required min={-10000} max={10000} value={delta} onChange={(e) => setDelta(e.target.value)} /></Field>
          <Field label="Motif"><input className="field" maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
          <div className="flex justify-end"><Button type="submit" disabled={pending || !Number(delta)}>Appliquer</Button></div>
        </form>
      </Dialog>
      <Dialog open={open === "suspend"} onClose={close} title={suspended ? "Réactiver ce compte ?" : "Suspendre ce compte ?"}>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); act(() => setSuspended(id, !suspended, reason), close, suspended ? "Compte réactivé" : "Compte suspendu"); }}>
          <p className="text-soft">{email}{!suspended && " perdra l’accès à ses séries immédiatement. Son abonnement Stripe continue : résilie-le ou rembourse-le dans Stripe si besoin."}</p>
          {!suspended && <Field label="Motif, visible par la personne"><input className="field" maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>}
          <div className="flex justify-end"><Button type="submit" tone={suspended ? "primary" : "danger"} disabled={pending}>{suspended ? "Réactiver" : "Suspendre"}</Button></div>
        </form>
      </Dialog>
    </div>
  );
}

export function SyncButton() {
  const { act, pending } = useAction();
  return <Button tone="secondary" disabled={pending} onClick={() => act(syncStripe, undefined, "Offres synchronisées avec Stripe")}><RefreshCw className="size-4" />{pending ? "Synchronisation…" : "Synchroniser avec Stripe"}</Button>;
}

export function PlanForm({ plan, linked }: { plan: Plan; linked: boolean }) {
  const { act, pending } = useAction();
  const [f, setF] = useState({ ...plan, price: (plan.price_cents / 100).toFixed(2), unlimited: plan.max_series === null, series: String(plan.max_series ?? 0) });
  const number = (key: "max_episodes_month" | "max_stories_month" | "max_assists_month" | "max_episodes_per_series", label: string, max = 100000) => (
    <Field label={label}><input className="field" type="number" required min={key === "max_episodes_per_series" ? 1 : 0} max={max} value={f[key]} onChange={(e) => setF({ ...f, [key]: Number(e.target.value) })} /></Field>
  );
  return (
    <form className="panel space-y-4 p-5" aria-label={`Offre ${plan.name}`} onSubmit={(e) => {
      e.preventDefault();
      act(() => savePlan(plan.id, {
        name: f.name, tagline: f.tagline, price_cents: Math.round(Number(f.price) * 100), max_series: f.unlimited ? null : Number(f.series),
        max_episodes_month: f.max_episodes_month, max_stories_month: f.max_stories_month, max_assists_month: f.max_assists_month,
        max_episodes_per_series: f.max_episodes_per_series, features: f.features, is_active: f.is_active,
      }), undefined, "Offre enregistrée");
    }}>
      <div className="flex items-center justify-between"><h2 className="text-lg">{plan.name}</h2>{plan.id !== "free" && <Badge tone={linked ? "good" : "warn"}>{linked ? "Reliée à Stripe" : "Non reliée"}</Badge>}</div>
      <Field label="Nom"><input className="field" required maxLength={40} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="Accroche"><input className="field" maxLength={200} value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} /></Field>
      <Field label="Prix par mois, en euros"><input className="field" type="number" step="0.01" min="0" required disabled={plan.id === "free"} value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></Field>
      <div>
        <Field label="Séries conservées"><input className="field" type="number" min={0} required disabled={f.unlimited} value={f.series} onChange={(e) => setF({ ...f, series: e.target.value })} /></Field>
        <label className="mt-2 flex gap-2 text-[15px] text-soft"><input type="checkbox" className="accent-violet" checked={f.unlimited} onChange={(e) => setF({ ...f, unlimited: e.target.checked })} />Sans limite</label>
      </div>
      {number("max_episodes_month", "Épisodes par mois")}{number("max_episodes_per_series", "Épisodes par série", 60)}
      {number("max_stories_month", "Créations de séries par mois")}{number("max_assists_month", "Storyboards et aides TikTok par mois")}
      <fieldset className="space-y-2"><legend className="mb-1 text-sm font-medium text-soft">Fonctionnalités</legend>
        {(Object.keys(FEATURE_LABELS) as Feature[]).map((k) => <label key={k} className="flex gap-2 text-[15px]"><input type="checkbox" className="accent-violet" checked={f.features.includes(k)} onChange={(e) => setF({ ...f, features: e.target.checked ? [...f.features, k] : f.features.filter((x) => x !== k) })} />{FEATURE_LABELS[k]}</label>)}
      </fieldset>
      {plan.id !== "free" && <label className="flex gap-2 text-[15px]"><input type="checkbox" className="accent-violet" checked={f.is_active} onChange={(e) => setF({ ...f, is_active: e.target.checked })} />En vente</label>}
      <Button type="submit" className="w-full" disabled={pending}>Enregistrer</Button>
    </form>
  );
}
