"use client";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button, Field } from "@/components/ui/kit";
import { useAction } from "@/components/ui/use-action";
import { createCharacter, deleteCharacter, moveCharacter, saveCharacter, type CharacterInput } from "@/lib/actions/series";
import type { Character } from "@/lib/types";

const EMPTY: CharacterInput = { name: "", role: "", appearance: "", clothing: "", personality: "", backstory: "", voice: "", visual_tag: "" };
const TEXTS = [
  ["appearance", "Apparence physique"], ["clothing", "Vêtements"], ["personality", "Personnalité"], ["backstory", "Histoire"], ["voice", "Voix et façon de parler"],
] as const;

function Form({ initial, pending, submit, onSubmit }: { initial: CharacterInput; pending: boolean; submit: string; onSubmit: (v: CharacterInput) => void }) {
  const [form, setForm] = useState(initial);
  const set = (key: keyof CharacterInput) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });
  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}>
      <Field label="Nom"><input className="field" required maxLength={80} value={form.name} onChange={set("name")} /></Field>
      <Field label="Rôle"><input className="field" maxLength={300} value={form.role} onChange={set("role")} /></Field>
      {TEXTS.map(([key, label]) => <Field key={key} label={label}><textarea className="field field-sizing-content min-h-24" maxLength={6000} value={form[key]} onChange={set(key)} /></Field>)}
      <Field label="Empreinte visuelle (en anglais)" hint="Recopiée mot pour mot dans chaque prompt d’image. Mets-la à jour si tu changes le physique ou la tenue.">
        <textarea className="field field-sizing-content min-h-24" maxLength={6000} value={form.visual_tag} onChange={set("visual_tag")} />
      </Field>
      <div className="md:col-span-2"><Button type="submit" disabled={pending}>{submit}</Button></div>
    </form>
  );
}

export function CharacterEditor({ seriesId, characters }: { seriesId: string; characters: Character[] }) {
  const { act, pending } = useAction();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Character | null>(null);
  const icon = "rounded-md p-2 text-mute hover:bg-raised hover:text-text disabled:opacity-30";
  return (
    <>
      <div className="space-y-4">
        {characters.map((c, i) => (
          <details key={c.id} className="panel group" open={i === 0}>
            <summary className="flex list-none items-center gap-4 p-4 md:px-6">
              <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-lg bg-raised font-poster text-2xl font-extrabold text-violet-lit">{c.name.charAt(0).toUpperCase()}</span>
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{c.name}</span><span className="block truncate text-[15px] text-mute">{c.role}</span></span>
              <span className="flex" onClick={(e) => e.preventDefault()}>
                <button type="button" className={icon} aria-label={`Monter ${c.name}`} disabled={pending || i === 0} onClick={() => act(() => moveCharacter(seriesId, c.id, -1))}><ArrowUp className="size-4" /></button>
                <button type="button" className={icon} aria-label={`Descendre ${c.name}`} disabled={pending || i === characters.length - 1} onClick={() => act(() => moveCharacter(seriesId, c.id, 1))}><ArrowDown className="size-4" /></button>
                <button type="button" className={icon} aria-label={`Supprimer ${c.name}`} onClick={() => setRemoving(c)}><Trash2 className="size-4" /></button>
              </span>
            </summary>
            <div className="border-t border-line p-4 md:p-6">
              <Form initial={c} pending={pending} submit="Enregistrer la fiche" onSubmit={(v) => act(() => saveCharacter(c.id, v), undefined, "Fiche enregistrée")} />
            </div>
          </details>
        ))}
      </div>
      <Button tone="secondary" className="mt-6" onClick={() => setAdding(true)}><Plus className="size-4" />Ajouter un personnage</Button>
      <Dialog open={adding} onClose={() => setAdding(false)} title="Nouveau personnage">
        <Form initial={EMPTY} pending={pending} submit="Ajouter" onSubmit={(v) => act(() => createCharacter(seriesId, v), () => setAdding(false), "Personnage ajouté")} />
      </Dialog>
      <Dialog open={removing !== null} onClose={() => setRemoving(null)} title={`Supprimer ${removing?.name ?? ""} ?`}>
        <p className="text-soft">La fiche sera effacée. Les épisodes déjà écrits ne changent pas.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button tone="secondary" onClick={() => setRemoving(null)}>Garder</Button>
          <Button tone="danger" disabled={pending} onClick={() => removing && act(() => deleteCharacter(removing.id), () => setRemoving(null), "Personnage supprimé")}>Supprimer</Button>
        </div>
      </Dialog>
    </>
  );
}
