"use client";
import { useEffect, useState } from "react";

type Toast = { id: number; text: string; tone: "ok" | "bad" };
let push: ((t: Omit<Toast, "id">) => void) | null = null;
export const toast = {
  ok: (text: string) => push?.({ text, tone: "ok" }),
  bad: (text: string) => push?.({ text, tone: "bad" }),
};

export function ToastHost() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    push = (t) => {
      const id = Date.now() + Math.random();
      setItems((l) => [...l.slice(-2), { ...t, id }]);
      setTimeout(() => setItems((l) => l.filter((x) => x.id !== id)), t.tone === "bad" ? 7000 : 3500);
    };
    return () => { push = null; };
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex flex-col items-center gap-2 md:bottom-6">
      {items.map((t) => (
        <div key={t.id} className="rise flex max-w-md items-start gap-2.5 rounded-lg border border-edge bg-raised px-4 py-3 text-[15px]">
          <span aria-hidden className={`mt-2 size-2 shrink-0 rounded-full ${t.tone === "ok" ? "bg-good" : "bg-bad"}`} />
          {t.text}
        </div>
      ))}
    </div>
  );
}
