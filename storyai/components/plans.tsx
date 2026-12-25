import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { euros } from "@/lib/format";
import { planLines } from "@/lib/plan-copy";
import type { Plan } from "@/lib/types";

export function PlanCards({ plans, action, current }: { plans: Plan[]; action: (plan: Plan) => ReactNode; current?: string }) {
  const unlimited = plans.find((p) => p.max_series === null);
  return (
    <>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        {plans.map((p) => (
          <article key={p.id} className={`rounded-xl border p-6 ${p.id === "creator" ? "border-violet-lit bg-violet/10" : "border-line bg-panel"}`} aria-label={`Offre ${p.name}`}>
            <h3 className="text-xl">{p.name}</h3>
            <p className="mt-1 text-soft">{p.tagline}</p>
            <p className="mt-5"><span className="text-4xl font-semibold tracking-tight">{p.price_cents ? euros(p.price_cents) : "Gratuit"}</span>{p.price_cents > 0 && <span className="text-soft"> / mois</span>}</p>
            <div className="mt-5">{current === p.id ? <p className="flex h-11 items-center justify-center rounded-lg border border-line text-[15px] text-soft">Ton offre actuelle</p> : action(p)}</div>
            <ul className="mt-6 space-y-2.5 text-[15px]">
              {planLines(p).map((l) => <li key={l} className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-violet-lit" aria-hidden />{l}</li>)}
            </ul>
          </article>
        ))}
      </div>
      <p className="mt-5 text-sm text-mute">Prix TTC, sans engagement : tu résilies en ligne quand tu veux.{unlimited && ` *Dans la limite d’un usage raisonnable : ${unlimited.max_stories_month} créations de séries par mois.`}</p>
    </>
  );
}
