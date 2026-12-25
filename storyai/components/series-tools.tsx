"use client";
import { Copy, Download, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button, ButtonLink, Field } from "@/components/ui/kit";
import { useAction } from "@/components/ui/use-action";
import { addEpisode, duplicateSeries, saveSeries } from "@/lib/actions/series";
import type { Series } from "@/lib/types";

export function ExportButton({ id, episode, canExport }: { id: string; episode?: number; canExport: boolean }) {
  const [open, setOpen] = useState(false);
  const url = (format: string) => `/api/series/${id}/export?format=${format}${episode ? `&episode=${episode}` : ""}`;
  return (
    <>
      <Button tone="secondary" onClick={() => setOpen(true)}><Download className="size-4" />Exporter</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={episode ? "Exporter l’épisode" : "Exporter la série"}>
        {canExport ? (
          <div className="grid gap-2">
            {[["md", "Markdown", "Pour Notion, Obsidian ou Google Docs"], ["txt", "Texte", "Pour un prompteur ou un message"], ["json", "JSON", "Pour tes propres outils"]].map(([format, name, note]) => (
              <a key={format} href={url(format!)} download onClick={() => setOpen(false)} className="rounded-lg border border-line p-4 hover:border-edge hover:bg-raised"><span className="block font-medium">{name}</span><span className="text-sm text-mute">{note}</span></a>
            ))}
          </div>
        ) : (
          <><p className="text-soft">L’export des scripts est inclus à partir de l’offre Creator.</p><ButtonLink href="/billing" className="mt-6">Voir les offres</ButtonLink></>
        )}
      </Dialog>
    </>
  );
}

export function SeriesTools({ id, canExport }: { id: string; canExport: boolean }) {
  const router = useRouter();
  const { act, pending } = useAction();
  return (
    <>
      <Button tone="secondary" disabled={pending} onClick={() => act(() => duplicateSeries(id), (copy) => router.push(`/series/${copy}`), "Série dupliquée")}><Copy className="size-4" />Dupliquer</Button>
      <ExportButton id={id} canExport={canExport} />
    </>
  );
}

export function AddEpisode({ seriesId, disabled, max }: { seriesId: string; disabled: boolean; max: number }) {
  const router = useRouter();
  const { act, pending } = useAction();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [outline, setOutline] = useState("");
  if (disabled) return <p className="mt-4 text-sm text-mute">Ton offre permet {max} épisodes par série.</p>;
  return (
    <>
      <Button tone="ghost" className="mt-3" onClick={() => setOpen(true)}><Plus className="size-4" />Ajouter un épisode</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Ajouter un épisode">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); act(() => addEpisode(seriesId, { title, outline }), (n) => { setOpen(false); router.push(`/series/${seriesId}/episodes/${n}`); }); }}>
          <Field label="Titre"><input className="field" required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Ce qui s’y passe" hint="L’IA s’appuiera sur ce résumé pour écrire l’épisode."><textarea className="field min-h-28" value={outline} onChange={(e) => setOutline(e.target.value)} /></Field>
          <div className="flex justify-end"><Button type="submit" disabled={pending}>Ajouter</Button></div>
        </form>
      </Dialog>
    </>
  );
}

const FIELDS = [
  ["logline", "Pitch"], ["synopsis", "Synopsis"], ["arc_beginning", "Début"], ["arc_middle", "Développement"], ["arc_end", "Fin"],
  ["tone", "Ton"], ["visual_style", "Style visuel, commun à tous les épisodes"],
] as const;

export function SeriesDetails({ series }: { series: Series }) {
  const { act, pending } = useAction();
  const [form, setForm] = useState(() => ({
    title: series.title, tone: series.tone, logline: series.logline, synopsis: series.synopsis, arc_beginning: series.arc_beginning,
    arc_middle: series.arc_middle, arc_end: series.arc_end, visual_style: series.visual_style,
  }));
  return (
    <details className="group mt-12 border-t border-line pt-6">
      <summary className="flex list-none items-center justify-between text-xl font-semibold">Intrigue et style <span className="text-sm font-medium text-violet-lit group-open:hidden">Afficher et modifier</span></summary>
      <p className="mt-3 rounded-lg text-[15px] text-mute">Attention, cette partie révèle la fin. Les prochains épisodes générés suivront tes modifications.</p>
      <form className="mt-6 grid gap-5 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); act(() => saveSeries(series.id, form), undefined, "Série enregistrée"); }}>
        <div className="md:col-span-2">
          <Field label="Titre"><input className="field" required maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          {series.alt_titles.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-mute">Autres idées :
              {series.alt_titles.map((t) => <button key={t} type="button" onClick={() => setForm({ ...form, title: t })} className="rounded-md border border-line px-2.5 py-1 text-soft hover:border-edge hover:text-text">{t}</button>)}
            </div>
          )}
        </div>
        {FIELDS.map(([key, label]) => (
          <div key={key} className={key === "synopsis" ? "md:col-span-2" : ""}>
            <Field label={label}><textarea className="field field-sizing-content min-h-24" maxLength={key === "tone" ? 300 : 6000} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></Field>
          </div>
        ))}
        <div className="md:col-span-2"><Button type="submit" disabled={pending}>Enregistrer</Button></div>
      </form>
    </details>
  );
}
