"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/toast";

type Event = { type: "start" | "ping" } | { type: "progress"; chars: number } | { type: "error"; code: string; message: string } | { type: "done"; seriesId?: string };

/** Lance une génération et suit son flux NDJSON. */
export function useGeneration(url: string) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [chars, setChars] = useState(0);
  const busy = useRef(false);

  async function start(body: object, onDone: (event: { seriesId?: string }) => void) {
    if (busy.current) return;
    busy.current = true;
    setRunning(true); setChars(0);
    let finished = false;
    const fail = (code: string, message: string) => {
      finished = true;
      toast.bad(message);
      if (code === "UNAUTHENTICATED") router.push("/login");
      if (code === "BUSY") router.refresh();
    };
    try {
      const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!response.ok || !response.body) {
        const error = await response.json().catch(() => null);
        fail(error?.code ?? "UNKNOWN", error?.message ?? "La génération n’a pas pu démarrer. Réessaie.");
        return;
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        for (const line of lines) {
          if (!line) continue;
          const event = JSON.parse(line) as Event;
          if (event.type === "progress") setChars(event.chars);
          if (event.type === "error") fail(event.code, event.message);
          if (event.type === "done") { finished = true; onDone(event); }
        }
      }
      if (!finished) throw new Error("flux interrompu");
    } catch {
      if (!finished) toast.bad("Connexion interrompue. La génération continue : recharge la page dans une minute.");
      router.refresh();
    } finally {
      busy.current = false;
      setRunning(false);
    }
  }
  return { start, running, chars };
}

/** Avancement honnête : le temps réflexion est indéterminé, puis la barre suit le texte reçu. */
export function Progress({ chars, expected, steps }: { chars: number; expected: number; steps: string[] }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const ratio = Math.min(0.97, chars / expected);
  const current = chars === 0 ? 0 : Math.min(steps.length - 1, 1 + Math.floor(ratio * (steps.length - 1)));
  return (
    <div className="panel rise p-6 md:p-8" role="status">
      <div className="flex items-center justify-between gap-4 text-sm text-mute">
        <span className="flex items-center gap-2"><span className="rec size-2.5 rounded-full bg-bad" aria-hidden />En cours d’écriture</span>
        <span className="tabular-nums">{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}</span>
      </div>
      <p className="mt-4 text-xl font-medium md:text-2xl">{steps[current]}…</p>
      <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-violet-lit transition-[width] duration-500" style={{ width: `${Math.max(3, ratio * 100)}%` }} />
      </div>
      <p className="mt-4 text-sm text-mute">Cela prend souvent une à deux minutes. Tu peux quitter cette page : le résultat sera enregistré.</p>
    </div>
  );
}

/** Affiché quand une génération lancée ailleurs est encore en cours. */
export function Waiting() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(t);
  }, [router]);
  return (
    <div className="panel flex items-center gap-3 p-6 text-soft" role="status">
      <span className="rec size-2.5 rounded-full bg-bad" aria-hidden />
      Une génération est en cours. Cette page se mettra à jour toute seule.
    </div>
  );
}
