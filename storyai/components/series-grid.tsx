"use client";
import { Copy, Download, FolderOpen, MoreHorizontal, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Poster } from "@/components/poster";
import { Dialog } from "@/components/ui/dialog";
import { Button, Field } from "@/components/ui/kit";
import { useAction } from "@/components/ui/use-action";
import { deleteSeries, duplicateSeries, setProject } from "@/lib/actions/series";
import type { SeriesCard } from "@/lib/data";
import { GENRES, GENRE_LABELS } from "@/lib/types";

export function SeriesGrid({ series, canGroup, canExport }: { series: SeriesCard[]; canGroup: boolean; canExport: boolean }) {
  const [genre, setGenre] = useState("");
  const [project, setProjectFilter] = useState("");
  const [query, setQuery] = useState("");
  const projects = [...new Set(series.map((s) => s.project).filter(Boolean))].sort();
  const genres = GENRES.filter((g) => series.some((s) => s.genre === g));
  const shown = series.filter((s) => (!genre || s.genre === genre) && (!project || s.project === project) && s.title.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h2 className="mr-auto text-xl">Mes projets</h2>
        {series.length > 3 && <input className="field max-w-52" type="search" placeholder="Chercher un titre" aria-label="Chercher un titre" value={query} onChange={(e) => setQuery(e.target.value)} />}
        {genres.length > 1 && <select className="field w-auto" aria-label="Filtrer par genre" value={genre} onChange={(e) => setGenre(e.target.value)}><option value="">Tous les genres</option>{genres.map((g) => <option key={g} value={g}>{GENRE_LABELS[g]}</option>)}</select>}
        {projects.length > 0 && <select className="field w-auto" aria-label="Filtrer par projet" value={project} onChange={(e) => setProjectFilter(e.target.value)}><option value="">Tous les projets</option>{projects.map((p) => <option key={p}>{p}</option>)}</select>}
      </div>
      {shown.length ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((s) => <Card key={s.id} series={s} projects={projects} canGroup={canGroup} canExport={canExport} />)}
        </ul>
      ) : <p className="panel p-6 text-soft">Aucune série ne correspond à ces filtres.</p>}
    </section>
  );
}

function Card({ series: s, projects, canGroup, canExport }: { series: SeriesCard; projects: string[]; canGroup: boolean; canExport: boolean }) {
  const router = useRouter();
  const { act, pending } = useAction();
  const [menu, setMenu] = useState(false);
  const [dialog, setDialog] = useState<"delete" | "project" | null>(null);
  const [name, setName] = useState(s.project);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("pointerdown", close); document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [menu]);
  const item = "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[15px] hover:bg-line disabled:opacity-50";
  return (
    <li className={`rise ${pending ? "opacity-60" : ""}`}>
      <Link href={`/series/${s.id}`} className="group block rounded-lg">
        <Poster title={s.title} genre={s.genre} className="transition-transform duration-300 group-hover:-translate-y-1" />
      </Link>
      <div ref={root} className="relative mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link href={`/series/${s.id}`} className="line-clamp-1 font-medium hover:underline">{s.title}</Link>
          <p className="text-sm text-mute">{s.written} / {s.total} épisodes écrits</p>
          {s.project && <p className="truncate text-sm text-violet-lit">{s.project}</p>}
        </div>
        <button type="button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label={`Actions pour ${s.title}`} className="-mr-2 -mt-1 rounded-md p-2 text-mute hover:bg-raised hover:text-text"><MoreHorizontal className="size-5" /></button>
        {menu && (
          <div className="absolute bottom-9 right-0 z-10 w-52 rounded-lg border border-edge bg-raised p-1">
            <button type="button" className={item} disabled={pending} onClick={() => { setMenu(false); act(() => duplicateSeries(s.id), () => router.refresh(), "Série dupliquée"); }}><Copy className="size-4" />Dupliquer</button>
            {canGroup && <button type="button" className={item} onClick={() => { setMenu(false); setName(s.project); setDialog("project"); }}><FolderOpen className="size-4" />Classer</button>}
            {canExport && <a className={item} href={`/api/series/${s.id}/export?format=md`} download onClick={() => setMenu(false)}><Download className="size-4" />Exporter</a>}
            <button type="button" className={`${item} text-bad`} onClick={() => { setMenu(false); setDialog("delete"); }}><Trash2 className="size-4" />Supprimer</button>
          </div>
        )}
      </div>
      <Dialog open={dialog === "delete"} onClose={() => setDialog(null)} title={`Supprimer « ${s.title} » ?`}>
        <p className="text-soft">Les épisodes, personnages et storyboards seront effacés définitivement. Les crédits utilisés ne sont pas rendus.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button tone="secondary" onClick={() => setDialog(null)}>Garder la série</Button>
          <Button tone="danger" disabled={pending} onClick={() => act(() => deleteSeries(s.id), () => { setDialog(null); router.refresh(); }, "Série supprimée")}>Supprimer</Button>
        </div>
      </Dialog>
      <Dialog open={dialog === "project"} onClose={() => setDialog(null)} title="Classer dans un projet">
        <form onSubmit={(e) => { e.preventDefault(); act(() => setProject(s.id, name), () => { setDialog(null); router.refresh(); }, "Classement enregistré"); }}>
          <Field label="Nom du projet" hint="Laisse vide pour retirer la série de son projet.">
            <input className="field" list={`p-${s.id}`} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <datalist id={`p-${s.id}`}>{projects.map((p) => <option key={p} value={p} />)}</datalist>
          <div className="mt-6 flex justify-end"><Button type="submit" disabled={pending}>Enregistrer</Button></div>
        </form>
      </Dialog>
    </li>
  );
}
