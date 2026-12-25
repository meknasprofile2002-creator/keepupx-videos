"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "@/components/ui/toast";

export function CopyButton({ text, label = "Copier" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-soft hover:bg-raised hover:text-text" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1600); }
      catch { toast.bad("Copie impossible : sélectionne le texte et copie-le à la main."); }
    }}>{done ? <Check className="size-3.5 text-good" /> : <Copy className="size-3.5" />}{done ? "Copié" : label}</button>
  );
}
