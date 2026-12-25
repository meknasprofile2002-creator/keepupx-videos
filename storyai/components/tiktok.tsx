"use client";
import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CopyButton } from "@/components/ui/copy";
import { Button } from "@/components/ui/kit";
import { useAction } from "@/components/ui/use-action";
import { Progress, useGeneration } from "@/components/use-generation";
import { saveTiktok } from "@/lib/actions/series";
import type { Tiktok } from "@/lib/types";

const LIMIT = 2200;

export function TiktokAssistant({ seriesId, episodeId, number, data, advanced, busy, waiting }: {
  seriesId: string; episodeId: string; number: number; data: Tiktok | null; advanced: boolean; busy: boolean; waiting: ReactNode;
}) {
  const router = useRouter();
  const gen = useGeneration("/api/generate/tiktok");
  const { act, pending } = useAction();
  const [caption, setCaption] = useState(data?.description ?? "");
  const [tags, setTags] = useState(data?.hashtags.join(" ") ?? "");
  const start = () => void gen.start({ seriesId, number }, () => router.refresh());
  if (gen.running) return <Progress chars={gen.chars} expected={advanced ? 2600 : 700} steps={["Lecture du script", "Description et hashtags", "Titres à l’écran", advanced ? "Accroches et rythme" : "Relecture", "Vérification"]} />;
  if (busy) return waiting;
  if (!data) return (
    <div className="panel p-6 md:p-8">
      <h2 className="text-2xl">Prépare la publication</h2>
      <p className="mt-2 max-w-xl text-soft">Description, hashtags et titres à l’écran{advanced ? ", accroches alternatives, conseils de montage et variantes de cliffhanger" : ""}, écrits à partir de ton script. Sans crédit d’épisode.</p>
      <Button size="lg" className="mt-6" onClick={start}>Préparer la publication</Button>
    </div>
  );
  const post = `${caption}\n\n${tags}`.trim();
  const hashtags = tags.split(/\s+/).filter(Boolean).map((t) => (t.startsWith("#") ? t : `#${t}`)).slice(0, 30);
  const dirty = caption !== data.description || hashtags.join(" ") !== data.hashtags.join(" ");
  const list = (title: string, items: string[]) => items.length > 0 && (
    <section className="panel p-5"><h2 className="mb-2 text-lg">{title}</h2><ul className="divide-y divide-line">{items.map((t, i) => <li key={i} className="flex items-start justify-between gap-3 py-2.5"><span>{t}</span><CopyButton text={t} /></li>)}</ul></section>
  );
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="panel p-5 lg:row-span-2">
        <div className="mb-2 flex items-center justify-between"><h2 className="text-lg">Description et hashtags</h2><CopyButton text={post} label="Tout copier" /></div>
        <textarea aria-label="Description" className="field field-sizing-content min-h-28" maxLength={2000} value={caption} onChange={(e) => setCaption(e.target.value)} />
        <textarea aria-label="Hashtags" className="field field-sizing-content mt-3 min-h-16 text-blue" maxLength={1000} value={tags} onChange={(e) => setTags(e.target.value)} />
        <p className="mt-2 text-sm text-mute">{post.length} / {LIMIT} caractères</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button disabled={!dirty || pending} onClick={() => act(() => saveTiktok(episodeId, { ...data, description: caption, hashtags }), () => router.refresh(), "Publication enregistrée")}>Enregistrer</Button>
          <Button tone="secondary" onClick={start}><RefreshCw className="size-4" />Proposer autre chose</Button>
        </div>
      </section>
      {list("Titres à l’écran", data.titles)}
      {list("Accroches pour les 3 premières secondes", data.hooks)}
      {(data.duration || data.pacing) && (
        <section className="panel p-5 lg:col-span-2"><h2 className="mb-3 text-lg">Durée et rythme</h2>
          {data.duration && <p>{data.duration}</p>}{data.pacing && <p className="mt-3 whitespace-pre-line text-soft">{data.pacing}</p>}</section>
      )}
      {list("Cliffhangers de rechange", data.cliffhangers)}
      {!advanced && <p className="text-soft lg:col-span-2">L’offre Pro ajoute des accroches alternatives, des conseils de rythme et des variantes de cliffhanger. <Link href="/billing" className="font-medium text-violet-lit hover:underline">Voir l’offre Pro</Link></p>}
      {advanced && !data.hooks.length && <p className="text-soft lg:col-span-2">Ces textes datent d’avant ton offre Pro. Clique sur « Proposer autre chose » pour obtenir l’analyse complète.</p>}
    </div>
  );
}
