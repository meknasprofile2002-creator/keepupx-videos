"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Poster } from "@/components/poster";
import { Button, Field } from "@/components/ui/kit";
import { Progress, useGeneration } from "@/components/use-generation";
import { seconds as fmt } from "@/lib/format";
import { DURATIONS, GENRES, GENRE_LABELS, type Genre } from "@/lib/types";

const IDEAS: Record<Genre, string> = {
  horreur: "Une gardienne de nuit découvre que l’ascenseur s’arrête à un étage qui n’existe pas.",
  thriller: "Un livreur reçoit chaque soir une commande passée depuis son propre appartement.",
  "science-fiction": "Une colonie martienne reçoit un message de secours daté de l’année suivante.",
  romance: "Deux inconnus se parlent par notes laissées dans le même livre de bibliothèque.",
  action: "Une ancienne cascadeuse a une nuit pour traverser la ville avec un témoin que tout le monde cherche.",
  fantastique: "Dans un village, chaque habitant perd un souvenir quand la lune est pleine. Sauf une adolescente.",
  drame: "Trois frères rouvrent le restaurant de leur père et trouvent sa dernière dette.",
};

export function NewSeries({ maxEpisodes }: { maxEpisodes: number }) {
  const router = useRouter();
  const gen = useGeneration("/api/generate/story");
  const [idea, setIdea] = useState("");
  const [genre, setGenre] = useState<Genre>("horreur");
  const [tone, setTone] = useState("");
  const [episodes, setEpisodes] = useState(Math.min(5, maxEpisodes));
  const [seconds, setSeconds] = useState(60);
  const [opening, setOpening] = useState(false);

  if (gen.running || opening) {
    return <Progress chars={gen.chars} expected={5000 + episodes * 350} steps={["Recherche du concept", "Titre et intrigue", "Création des personnages", "Plan des épisodes", "Relecture"]} />;
  }
  const choice = (on: boolean) => `rounded-lg border px-3.5 py-2 text-[15px] transition-colors ${on ? "border-violet-lit bg-violet/20 text-text" : "border-line text-soft hover:border-edge hover:text-text"}`;
  return (
    <form className="grid gap-10 lg:grid-cols-[1fr_260px]" onSubmit={(e) => {
      e.preventDefault();
      void gen.start({ idea, genre, tone, episodes, seconds }, ({ seriesId }) => { setOpening(true); router.push(`/series/${seriesId}`); });
    }}>
      <div className="space-y-8">
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-soft">Genre</legend>
          <div className="flex flex-wrap gap-2">
            {GENRES.map((g) => (
              <label key={g} className={`cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-violet-lit ${choice(g === genre)}`}>
                <input type="radio" name="genre" className="sr-only" checked={g === genre} onChange={() => setGenre(g)} />{GENRE_LABELS[g]}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <Field label="Ton idée" hint="Une phrase suffit. Laisse vide pour que StoryAI invente tout.">
            <textarea className="field min-h-32 text-lg" maxLength={2000} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder={IDEAS[genre]} />
          </Field>
          {!idea && <button type="button" onClick={() => setIdea(IDEAS[genre])} className="mt-2 text-sm font-medium text-violet-lit hover:underline">Utiliser cet exemple</button>}
        </div>
        <Field label="Ton (facultatif)"><input className="field" maxLength={200} value={tone} onChange={(e) => setTone(e.target.value)} placeholder="Oppressant, avec un peu d’humour noir" /></Field>
        <div className="grid gap-8 sm:grid-cols-2">
          <Field label={`Nombre d’épisodes : ${episodes}`} hint={`Jusqu’à ${maxEpisodes} avec ton offre.`}>
            <input type="range" className="h-8 w-full accent-violet" min={1} max={maxEpisodes} value={episodes} onChange={(e) => setEpisodes(Number(e.target.value))} />
          </Field>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-soft">Durée d’un épisode</legend>
            <div className="flex flex-wrap gap-2">
              {DURATIONS.map((d) => (
                <label key={d} className={`cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-violet-lit ${choice(d === seconds)}`}>
                  <input type="radio" name="seconds" className="sr-only" checked={d === seconds} onChange={() => setSeconds(d)} />{fmt(d)}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <Button type="submit" size="lg">Créer ma série</Button>
      </div>
      <div className="hidden lg:block"><Poster key={genre} title="Ton titre ici" genre={genre} className="rise" caption={`${episodes} épisode${episodes > 1 ? "s" : ""} de ${fmt(seconds)}`} /></div>
    </form>
  );
}
