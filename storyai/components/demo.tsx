"use client";
import { useState } from "react";
import { Poster } from "@/components/poster";

const STEPS = [
  ["Ton idée", "Une phrase et un genre suffisent."],
  ["Ta distribution", "Des fiches relues à chaque épisode."],
  ["Ton épisode", "Accroche, scènes, dialogues, cliffhanger."],
  ["Ton storyboard", "Un prompt prêt à copier pour chaque plan."],
] as const;

const Label = ({ children }: { children: React.ReactNode }) => <p className="text-sm text-mute">{children}</p>;

function Screen({ step }: { step: number }) {
  if (step === 0) return (
    <div className="grid gap-6 sm:grid-cols-[1fr_150px]">
      <div className="space-y-5">
        <div><Label>Idée</Label><p className="mt-1.5 rounded-lg border border-line bg-ink p-4 text-lg">Une gardienne de nuit découvre que l’ascenseur s’arrête à un étage qui n’existe pas.</p></div>
        <div className="flex flex-wrap gap-2 text-[15px]">{["Horreur", "8 épisodes", "60 s par épisode"].map((t) => <span key={t} className="rounded-lg border border-violet-lit bg-violet/20 px-3 py-1.5">{t}</span>)}</div>
        <div><Label>Pitch proposé</Label><p className="mt-1 text-soft">Chaque nuit à 3 h 07, un étage absent des plans s’ouvre sept minutes. Nora y entend la voix d’un technicien disparu, et il connaît son prénom.</p></div>
      </div>
      <Poster title="Le Septième Étage" genre="horreur" className="hidden sm:block" />
    </div>
  );
  if (step === 1) return (
    <div>
      <p className="text-2xl font-semibold">Nora Vasseur</p><p className="text-mute">Gardienne de nuit</p>
      <dl className="mt-5 grid gap-5 sm:grid-cols-2">
        {[["Apparence", "34 ans, cheveux noirs coupés au menton, fine cicatrice au sourcil gauche."], ["Vêtements", "Parka bleu nuit de l’agence, bottines noires, trousseau de clés à la ceinture."],
          ["Personnalité", "Méthodique. Incapable de laisser une porte entrouverte."], ["Voix", "Basse, phrases courtes. Répond aux questions par des questions."]].map(([k, v]) => <div key={k}><dt className="text-sm text-mute">{k}</dt><dd className="mt-1">{v}</dd></div>)}
      </dl>
    </div>
  );
  if (step === 2) return (
    <div className="space-y-5 font-script">
      <p className="rounded-lg bg-violet/15 p-4"><span className="mb-1 block font-sans text-sm text-violet-lit">Accroche, de 0 à 3 secondes</span>L’ascenseur s’ouvre sur un étage dans le noir. Une main tient la porte.</p>
      <div><p className="font-bold">INT. HALL DE LA TOUR — NUIT</p><p className="mt-1 text-soft">Le néon clignote. L’horloge passe à 3 h 07. L’ascenseur descend sans avoir été appelé.</p></div>
      <div className="border-l-2 border-blue pl-4"><p className="font-bold">NORA <span className="font-normal text-mute">(à voix basse)</span></p><p>Personne n’habite au sept.</p></div>
      <div className="border-l-2 border-blue pl-4"><p className="font-bold">ELIAS <span className="font-normal text-mute">(dans l’interphone)</span></p><p>Ne sors pas. Quoi que je te dise.</p></div>
      <p className="rounded-lg bg-violet/15 p-4"><span className="mb-1 block font-sans text-sm text-violet-lit">Cliffhanger</span>Au bout du couloir, Nora se voit elle-même, assise au comptoir.</p>
    </div>
  );
  return (
    <div className="space-y-5">
      <div className="flex items-baseline justify-between gap-4"><p className="text-xl font-semibold">Plan 3 : le bouton</p><p className="text-mute">4 s</p></div>
      <p>Un bouton 7 apparaît entre le 6 et le 8. Le doigt de Nora hésite, puis appuie.</p>
      <p className="text-soft"><span className="text-mute">Caméra : </span>gros plan sur le doigt, bascule vers le visage.<br /><span className="text-mute">Son : </span>bourdonnement du néon, silence, un coup sourd.</p>
      <div className="rounded-lg bg-ink p-4"><p className="text-sm font-medium text-soft">Prompt image</p><p lang="en" className="mt-1 text-[15px] text-mute">Close-up of Nora's finger hovering over a glowing lift button numbered 7, warm cabin light, teal hallway behind, 35mm. <span className="text-violet-lit">Nora: woman, 34, chin-length black hair, thin scar on left eyebrow, midnight blue parka, ring of keys.</span> Vertical 9:16.</p></div>
      <p className="text-sm text-mute">En violet : sa description, recopiée à l’identique dans chaque plan.</p>
    </div>
  );
}

export function Demo() {
  const [step, setStep] = useState(0);
  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr] lg:gap-12">
      <div role="tablist" aria-label="Étapes de création" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
        onKeyDown={(e) => {
          const d = ["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          const next = (step + d + STEPS.length) % STEPS.length;
          setStep(next); document.getElementById(`demo-${next}`)?.focus();
        }}>
        {STEPS.map(([title, text], i) => (
          <button key={title} id={`demo-${i}`} role="tab" type="button" aria-selected={i === step} aria-controls="demo-panel" tabIndex={i === step ? 0 : -1} onClick={() => setStep(i)}
            className={`flex shrink-0 items-baseline gap-4 rounded-xl border px-4 py-3 text-left transition-colors lg:px-5 lg:py-4 ${i === step ? "border-line bg-panel" : "border-transparent text-mute hover:text-text"}`}>
            <span className={`font-poster text-2xl font-extrabold leading-none lg:text-3xl ${i === step ? "text-violet-lit" : ""}`}>{i + 1}</span>
            <span><span className="block whitespace-nowrap text-lg font-medium">{title}</span><span className="hidden text-[15px] text-mute lg:block">{text}</span></span>
          </button>
        ))}
      </div>
      <div id="demo-panel" role="tabpanel" aria-labelledby={`demo-${step}`} tabIndex={0} className="panel p-5 md:p-8 lg:min-h-[470px]"><div key={step} className="rise"><Screen step={step} /></div></div>
    </div>
  );
}
