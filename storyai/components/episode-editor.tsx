"use client";
import { ArrowDown, ArrowUp, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button, ButtonLink, Field } from "@/components/ui/kit";
import { useAction } from "@/components/ui/use-action";
import { Progress, useGeneration, Waiting } from "@/components/use-generation";
import { saveEpisode } from "@/lib/actions/series";
import { count, seconds as fmt } from "@/lib/format";
import type { Beat, Episode } from "@/lib/types";

const STEPS = ["Relecture des épisodes précédents", "Écriture de l’accroche", "Scènes et dialogues", "Mouvements de caméra", "Cliffhanger"];

type Base = { episode: Episode; seriesId: string; seconds: number; credits: number };

/** `running` vient du serveur : la page garde le même composant pendant toute la génération. */
export function WriteEpisode({ episode, seriesId, seconds, credits, skipped, running }: Base & { skipped?: boolean; running?: boolean }) {
  const router = useRouter();
  const gen = useGeneration("/api/generate/episode");
  const { act, pending } = useAction();
  const [title, setTitle] = useState(episode.title);
  const [outline, setOutline] = useState(episode.outline);
  const [note, setNote] = useState("");
  if (gen.running) return <Progress chars={gen.chars} expected={1500 + seconds * 45} steps={STEPS} />;
  if (running) return <Waiting />;

  const write = () => void gen.start({ seriesId, number: episode.number, note }, () => router.refresh());
  const plan = { title, outline, hook: episode.hook, beats: episode.beats, cliffhanger: episode.cliffhanger, recap: episode.recap };
  const changed = title !== episode.title || outline !== episode.outline;
  return (
    <form className="max-w-3xl space-y-5" onSubmit={(e) => { e.preventDefault(); if (changed) act(() => saveEpisode(episode.id, plan), write); else write(); }}>
      <Field label="Titre"><input className="field" required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Ce qui se passe dans l’épisode"><textarea className="field field-sizing-content min-h-28" maxLength={6000} value={outline} onChange={(e) => setOutline(e.target.value)} /></Field>
      <Field label="Une demande particulière (facultatif)"><textarea className="field min-h-20" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Termine sur le téléphone qui sonne. Un seul décor." /></Field>
      {skipped && <p className="text-[15px] text-warn">Un épisode précédent n’est pas encore écrit : la continuité s’appuiera seulement sur le plan.</p>}
      {credits > 0 ? (
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" size="lg" disabled={pending}>Écrire l’épisode</Button>
          <span className="text-sm text-mute">1 crédit, il t’en reste {credits}. Durée visée : {fmt(seconds)}.</span>
          {changed && <Button tone="ghost" disabled={pending} onClick={() => act(() => saveEpisode(episode.id, plan), undefined, "Plan enregistré")}>Enregistrer sans écrire</Button>}
        </div>
      ) : (
        <div className="panel p-6"><p className="font-medium">Tu as utilisé tous tes épisodes du mois.</p><p className="mt-1 text-soft">Ton plan reste modifiable. Change d’offre pour écrire maintenant.</p>
          <div className="mt-5 flex flex-wrap gap-2"><ButtonLink href="/billing">Voir les offres</ButtonLink>{changed && <Button tone="secondary" disabled={pending} onClick={() => act(() => saveEpisode(episode.id, plan), undefined, "Plan enregistré")}>Enregistrer le plan</Button>}</div></div>
      )}
    </form>
  );
}

const words = (text: string) => (text.match(/[\p{L}\p{N}]+(['’-][\p{L}\p{N}]+)*/gu) ?? []).length;

export function EpisodeEditor({ episode, seriesId, seconds, credits, cast, tools }: Base & { cast: string[]; tools: ReactNode }) {
  const router = useRouter();
  const gen = useGeneration("/api/generate/episode");
  const { act, pending } = useAction();
  const start = { title: episode.title, outline: episode.outline, hook: episode.hook, beats: episode.beats, cliffhanger: episode.cliffhanger, recap: episode.recap };
  const [form, setForm] = useState(start);
  const [saved, setSaved] = useState(() => JSON.stringify(start));
  const [rewrite, setRewrite] = useState(false);
  const [note, setNote] = useState("");
  const dirty = JSON.stringify(form) !== saved;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = () => { const snapshot = form; act(() => saveEpisode(episode.id, snapshot), () => setSaved(JSON.stringify(snapshot)), "Épisode enregistré"); };
  if (gen.running) return <Progress chars={gen.chars} expected={1500 + seconds * 45} steps={STEPS} />;

  const setBeat = (i: number, patch: Partial<Beat>) => setForm((f) => ({ ...f, beats: f.beats.map((b, j) => (j === i ? { ...b, ...patch } : b)) }));
  const move = (i: number, d: number) => setForm((f) => { const beats = [...f.beats]; [beats[i], beats[i + d]] = [beats[i + d]!, beats[i]!]; return { ...f, beats }; });
  const spoken = form.beats.flatMap((b) => b.dialogue).reduce((n, d) => n + words(d.line), 0);
  const speech = Math.round(spoken / 2.5);
  const icon = "rounded-md p-2 text-mute hover:bg-raised hover:text-text disabled:opacity-30";
  const area = "field field-sizing-content min-h-16 font-script text-[15px]";
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_260px]" onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "s") { e.preventDefault(); if (dirty && !pending) save(); } }}>
      <div className="min-w-0 space-y-6">
        <section className="rounded-xl border border-violet-lit/35 bg-violet/10 p-5">
          <Field label="Accroche, de 0 à 3 secondes"><textarea className={area} maxLength={6000} value={form.hook} onChange={(e) => setForm({ ...form, hook: e.target.value })} /></Field>
        </section>

        {form.beats.map((b, i) => (
          <section key={i} className="panel p-5" aria-label={`Scène ${i + 1}`}>
            <div className="mb-4 flex items-center gap-2">
              <span className="text-sm text-mute">Scène {i + 1}</span>
              <input aria-label={`Lieu de la scène ${i + 1}`} className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-1 font-script font-bold uppercase hover:bg-raised focus:bg-ink" maxLength={500} value={b.heading} onChange={(e) => setBeat(i, { heading: e.target.value })} />
              <button type="button" className={icon} aria-label="Monter la scène" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="size-4" /></button>
              <button type="button" className={icon} aria-label="Descendre la scène" disabled={i === form.beats.length - 1} onClick={() => move(i, 1)}><ArrowDown className="size-4" /></button>
              <button type="button" className={icon} aria-label="Supprimer la scène" onClick={() => setForm({ ...form, beats: form.beats.filter((_, j) => j !== i) })}><Trash2 className="size-4" /></button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Image"><textarea className={area} maxLength={4000} value={b.visual} onChange={(e) => setBeat(i, { visual: e.target.value })} /></Field>
              <Field label="Caméra"><textarea className={area} maxLength={4000} value={b.camera} onChange={(e) => setBeat(i, { camera: e.target.value })} /></Field>
              <div className="md:col-span-2"><Field label="Action"><textarea className={area} maxLength={4000} value={b.action} onChange={(e) => setBeat(i, { action: e.target.value })} /></Field></div>
            </div>
            <div className="mt-5 space-y-3">
              {b.dialogue.map((d, k) => {
                const set = (patch: Partial<typeof d>) => setBeat(i, { dialogue: b.dialogue.map((x, j) => (j === k ? { ...x, ...patch } : x)) });
                return (
                  <div key={k} className="grid grid-cols-[1fr_auto] gap-2 border-l-2 border-blue pl-4">
                    <div>
                      <div className="flex flex-wrap gap-2">
                        <input aria-label="Personnage" list="cast" className="w-44 rounded-md bg-transparent px-2 py-1 font-script font-bold uppercase hover:bg-raised focus:bg-ink" maxLength={80} value={d.character} onChange={(e) => set({ character: e.target.value })} />
                        <input aria-label="Intention de jeu" placeholder="intention" className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-1 font-script text-[15px] text-soft hover:bg-raised focus:bg-ink" maxLength={300} value={d.delivery} onChange={(e) => set({ delivery: e.target.value })} />
                      </div>
                      <textarea aria-label="Réplique" className="field-sizing-content w-full resize-none rounded-md bg-transparent px-2 py-1 font-script hover:bg-raised focus:bg-ink" rows={1} maxLength={1000} value={d.line} onChange={(e) => set({ line: e.target.value })} />
                    </div>
                    <button type="button" className={`${icon} self-start`} aria-label="Supprimer la réplique" onClick={() => setBeat(i, { dialogue: b.dialogue.filter((_, j) => j !== k) })}><Trash2 className="size-4" /></button>
                  </div>
                );
              })}
              <Button tone="ghost" size="sm" onClick={() => setBeat(i, { dialogue: [...b.dialogue, { character: cast[0] ?? "", line: "", delivery: "" }] })}><Plus className="size-4" />Réplique</Button>
            </div>
          </section>
        ))}
        <datalist id="cast">{cast.map((c) => <option key={c} value={c} />)}</datalist>
        <Button tone="secondary" onClick={() => setForm({ ...form, beats: [...form.beats, { heading: "INT. LIEU — JOUR", visual: "", camera: "", action: "", dialogue: [] }] })}><Plus className="size-4" />Ajouter une scène</Button>

        <section className="rounded-xl border border-violet-lit/35 bg-violet/10 p-5">
          <Field label="Cliffhanger"><textarea className={area} maxLength={6000} value={form.cliffhanger} onChange={(e) => setForm({ ...form, cliffhanger: e.target.value })} /></Field>
        </section>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-10 lg:self-start">
        <div className="flex flex-wrap gap-2 lg:flex-col">
          <Button onClick={save} disabled={!dirty || pending}>{dirty ? "Enregistrer" : "Enregistré"}</Button>
          {tools}
          <Button tone="secondary" onClick={() => setRewrite(true)}><RefreshCw className="size-4" />Réécrire avec l’IA</Button>
        </div>
        <dl className="space-y-3 text-[15px]">
          <div className="flex justify-between"><dt className="text-mute">Durée visée</dt><dd className="tabular-nums">{fmt(seconds)}</dd></div>
          <div className="flex justify-between"><dt className="text-mute">Temps parlé estimé</dt><dd className={`tabular-nums ${speech > seconds ? "text-warn" : ""}`}>{fmt(speech)}</dd></div>
          <div className="flex justify-between"><dt className="text-mute">Mots dits</dt><dd className="tabular-nums">{spoken}</dd></div>
        </dl>
        {speech > seconds && <p className="text-sm text-warn">Les dialogues dépassent la durée visée. Coupe quelques répliques.</p>}
        <Field label="Titre"><input className="field" maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
        <Field label="Mémoire pour la suite" hint="Ce que les prochains épisodes doivent savoir."><textarea className="field field-sizing-content min-h-24 text-[15px]" maxLength={6000} value={form.recap} onChange={(e) => setForm({ ...form, recap: e.target.value })} /></Field>
      </aside>

      {dirty && (
        <div className="rise fixed inset-x-4 bottom-20 z-10 flex items-center justify-between gap-4 rounded-lg border border-edge bg-raised px-4 py-2.5 lg:hidden">
          <span className="text-sm text-soft">Modifications non enregistrées</span><Button size="sm" onClick={save} disabled={pending}>Enregistrer</Button>
        </div>
      )}

      <Dialog open={rewrite} onClose={() => setRewrite(false)} title="Réécrire cet épisode ?">
        {credits > 0 ? (
          <form onSubmit={(e) => { e.preventDefault(); setRewrite(false); void gen.start({ seriesId, number: episode.number, note }, () => router.refresh()); }}>
            <p className="text-soft">Le script actuel, son storyboard et ses textes TikTok seront remplacés. Cela utilise 1 crédit sur {count(credits, "restant")}.</p>
            <div className="mt-4"><Field label="Ce que tu veux changer"><textarea className="field min-h-24" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Plus de tension, moins de dialogues" /></Field></div>
            <div className="mt-6 flex justify-end gap-2"><Button tone="secondary" onClick={() => setRewrite(false)}>Garder ce script</Button><Button type="submit">Réécrire</Button></div>
          </form>
        ) : <><p className="text-soft">Tu as utilisé tous tes épisodes du mois.</p><ButtonLink href="/billing" className="mt-6">Voir les offres</ButtonLink></>}
      </Dialog>
    </div>
  );
}
