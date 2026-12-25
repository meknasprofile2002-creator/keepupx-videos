"use client";
import { useState } from "react";
import { euros } from "@/lib/format";

type Point = { day: string; value: number };

/** Une seule mesure par graphique, une seule teinte ; valeurs au survol, au clavier et en tableau. */
export function DailyBars({ title, data, unit }: { title: string; data: Point[]; unit?: "euros" }) {
  const [active, setActive] = useState<number | null>(null);
  const show = (v: number) => (unit === "euros" ? euros(v) : new Intl.NumberFormat("fr-FR").format(v));
  const date = (d: string) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(d));
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((n, d) => n + d.value, 0);
  const point = active === null ? null : data[active]!;
  return (
    <figure className="panel p-5">
      <figcaption className="flex items-baseline justify-between gap-3"><span className="font-medium">{title}</span><span className="text-sm tabular-nums text-soft">{point ? `${date(point.day)} : ${show(point.value)}` : `Total : ${show(total)}`}</span></figcaption>
      <div className="mt-5 flex h-32 border-b border-edge outline-offset-4" role="img" tabIndex={0} aria-label={`${title} sur 30 jours, total ${show(total)}. Flèches pour parcourir les jours.`}
        onMouseLeave={() => setActive(null)} onBlur={() => setActive(null)}
        onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); setActive((a) => Math.min(data.length - 1, Math.max(0, (a ?? (d > 0 ? -1 : data.length)) + d))); } }}>
        {data.map((d, i) => (
          <div key={d.day} className="flex h-full flex-1 items-end px-px" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)}>
            <div className={`w-full rounded-t-[3px] ${active === i ? "bg-text" : "bg-violet-lit"}`} style={{ height: d.value ? `max(3px, ${(d.value / max) * 100}%)` : 0 }} />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-mute"><span>{date(data[0]!.day)}</span><span>max. {show(Math.max(...data.map((d) => d.value)))}</span><span>{date(data.at(-1)!.day)}</span></div>
      <details className="mt-3 text-sm text-mute"><summary>Voir le tableau</summary>
        <table className="mt-2 w-full"><thead className="sr-only"><tr><th>Jour</th><th>{title}</th></tr></thead><tbody>{data.filter((d) => d.value).map((d) => <tr key={d.day}><td className="py-0.5">{date(d.day)}</td><td className="text-right tabular-nums">{show(d.value)}</td></tr>)}{!total && <tr><td>Aucune donnée</td></tr>}</tbody></table>
      </details>
    </figure>
  );
}
