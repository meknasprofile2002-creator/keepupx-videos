"use client";
import { Pencil, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CopyButton } from "@/components/ui/copy";
import { Dialog } from "@/components/ui/dialog";
import { Button, Field } from "@/components/ui/kit";
import { useAction } from "@/components/ui/use-action";
import { Progress, useGeneration } from "@/components/use-generation";
import { saveScene } from "@/lib/actions/series";
import { seconds as fmt } from "@/lib/format";
import type { Scene } from "@/lib/types";

const TEXTS = [["description", "Description"], ["camera", "Caméra"], ["sound", "Ambiance sonore"], ["dialogue", "Dialogue"]] as const;

export function Storyboard({ seriesId, number, scenes, seconds, withPrompts, busy, waiting }: {
  seriesId: string; number: number; scenes: Scene[]; seconds: number; withPrompts: boolean; busy: boolean; waiting: ReactNode;
}) {
  const router = useRouter();
  const gen = useGeneration("/api/generate/storyboard");
  const [editing, setEditing] = useState<Scene | null>(null);
  const [redo, setRedo] = useState(false);
  const start = () => { setRedo(false); void gen.start({ seriesId, number }, () => router.refresh()); };
  if (gen.running) return <Progress chars={gen.chars} expected={(withPrompts ? 90 : 45) * seconds + 800} steps={["Lecture du script", "Découpage en plans", "Son et caméra", withPrompts ? "Prompts d’image et de vidéo" : "Durées", "Vérification"]} />;
  if (busy) return waiting;
  if (!scenes.length) return (
    <div className="panel p-6 md:p-8">
      <h2 className="text-2xl">Découpe l’épisode en plans</h2>
      <p className="mt-2 max-w-xl text-soft">Chaque plan reçoit une description, un mouvement de caméra, une ambiance sonore et une durée{withPrompts ? ", plus un prompt d’image et un prompt de vidéo où tes personnages restent identiques" : ""}. Sans crédit d’épisode.</p>
      <Button size="lg" className="mt-6" onClick={start}>Créer le storyboard</Button>
    </div>
  );
  const total = scenes.reduce((n, s) => n + s.seconds, 0);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-soft">{scenes.length} plans, {fmt(total)} au total pour {fmt(seconds)} visées</p>
        <Button tone="secondary" onClick={() => setRedo(true)}><RefreshCw className="size-4" />Refaire le storyboard</Button>
      </div>
      <div className="mb-8 flex h-2.5 gap-0.5" aria-hidden>{scenes.map((s) => <div key={s.id} className="rounded-sm bg-violet-lit/70" style={{ flexGrow: s.seconds }} />)}</div>
      <ol className="grid gap-5 md:grid-cols-2">
        {scenes.map((s) => (
          <li key={s.id} className="panel flex flex-col p-5">
            <div className="flex items-start gap-3">
              <span className="font-poster text-3xl font-extrabold leading-none text-violet-lit">{s.position}</span>
              <h2 className="min-w-0 flex-1 text-lg leading-snug">{s.title}</h2>
              <span className="text-sm tabular-nums text-mute">{s.seconds} s</span>
              <button type="button" aria-label={`Modifier le plan ${s.position}`} onClick={() => setEditing(s)} className="-m-1.5 rounded-md p-2 text-mute hover:bg-raised hover:text-text"><Pencil className="size-4" /></button>
            </div>
            <p className="mt-3">{s.description}</p>
            <dl className="mt-4 space-y-2 text-[15px]">
              {s.camera && <div><dt className="inline text-mute">Caméra : </dt><dd className="inline text-soft">{s.camera}</dd></div>}
              {s.sound && <div><dt className="inline text-mute">Son : </dt><dd className="inline text-soft">{s.sound}</dd></div>}
            </dl>
            {s.dialogue && <p className="mt-4 whitespace-pre-line border-l-2 border-blue pl-4 font-script">{s.dialogue}</p>}
            {(s.image_prompt || s.video_prompt) && (
              <div className="mt-auto space-y-3 pt-5">
                {([["Prompt image", s.image_prompt], ["Prompt vidéo", s.video_prompt]] as const).filter(([, t]) => t).map(([label, text]) => (
                  <div key={label} className="rounded-lg bg-ink p-3">
                    <div className="flex items-center justify-between"><span className="text-sm font-medium text-soft">{label}</span><CopyButton text={text} /></div>
                    <p className="mt-1 max-h-32 overflow-auto whitespace-pre-line text-sm text-mute" lang="en" tabIndex={0}>{text}</p>
                  </div>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
      {withPrompts && !scenes.some((s) => s.image_prompt) && <p className="mt-6 text-soft">Ce storyboard date d’avant ton offre Pro. Refais-le pour obtenir les prompts d’image et de vidéo.</p>}
      <Dialog open={redo} onClose={() => setRedo(false)} title="Refaire le storyboard ?">
        <p className="text-soft">Les plans actuels et tes modifications seront remplacés, à partir du script enregistré.</p>
        <div className="mt-6 flex justify-end gap-2"><Button tone="secondary" onClick={() => setRedo(false)}>Garder</Button><Button onClick={start}>Refaire</Button></div>
      </Dialog>
      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={`Plan ${editing?.position ?? ""}`}>
        {editing && <SceneForm scene={editing} withPrompts={withPrompts} onDone={() => { setEditing(null); router.refresh(); }} />}
      </Dialog>
    </>
  );
}

function SceneForm({ scene, withPrompts, onDone }: { scene: Scene; withPrompts: boolean; onDone: () => void }) {
  const { act, pending } = useAction();
  const [f, setF] = useState({ title: scene.title, description: scene.description, camera: scene.camera, sound: scene.sound, dialogue: scene.dialogue, seconds: scene.seconds, image_prompt: scene.image_prompt, video_prompt: scene.video_prompt });
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); act(() => saveScene(scene.id, f), onDone, "Plan enregistré"); }}>
      <div className="grid grid-cols-[1fr_7rem] gap-3">
        <Field label="Titre"><input className="field" maxLength={300} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Secondes"><input className="field" type="number" required min={1} max={120} value={f.seconds || ""} onChange={(e) => setF({ ...f, seconds: Number(e.target.value) })} /></Field>
      </div>
      {[...TEXTS, ...(withPrompts ? [["image_prompt", "Prompt image"], ["video_prompt", "Prompt vidéo"]] as const : [])].map(([key, label]) => (
        <Field key={key} label={label}><textarea className="field field-sizing-content min-h-16" maxLength={6000} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} /></Field>
      ))}
      <div className="flex justify-end"><Button type="submit" disabled={pending}>Enregistrer</Button></div>
    </form>
  );
}
