"use client";
import { useState } from "react";
import { logout } from "@/components/app-nav";
import { Dialog } from "@/components/ui/dialog";
import { Button, Field } from "@/components/ui/kit";
import { toast } from "@/components/ui/toast";
import { useAction } from "@/components/ui/use-action";
import { deleteAccount, saveProfile } from "@/lib/actions/account";
import { authMessage } from "@/lib/auth-messages";
import { browserClient } from "@/lib/supabase/browser";

export const LogoutButton = () => <Button tone="secondary" onClick={logout}>Se déconnecter</Button>;

export function ProfileForm({ name }: { name: string }) {
  const { act, pending } = useAction();
  const [value, setValue] = useState(name);
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); act(() => saveProfile(value), undefined, "Nom enregistré"); }}>
      <Field label="Nom affiché"><input className="field" maxLength={80} autoComplete="name" value={value} onChange={(e) => setValue(e.target.value)} /></Field>
      <Button type="submit" disabled={pending || value === name}>Enregistrer</Button>
    </form>
  );
}

export function EmailForm({ email }: { email: string }) {
  const [value, setValue] = useState(email);
  const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-4" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      const { error } = await browserClient().auth.updateUser({ email: value }, { emailRedirectTo: `${location.origin}/auth/callback?next=/settings` });
      setBusy(false);
      if (error) toast.bad(authMessage(error)); else toast.ok("Confirme le changement depuis le lien reçu par e-mail.");
    }}>
      <Field label="Adresse e-mail"><input className="field" type="email" required autoComplete="email" value={value} onChange={(e) => setValue(e.target.value)} /></Field>
      <Button type="submit" tone="secondary" disabled={busy || value === email}>Changer d’adresse</Button>
    </form>
  );
}

export function DeleteAccount({ email }: { email: string }) {
  const { act, pending } = useAction();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  return (
    <>
      <Button tone="danger" onClick={() => setOpen(true)}>Supprimer mon compte</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Supprimer ton compte ?">
        <form onSubmit={(e) => { e.preventDefault(); act(() => deleteAccount(value), () => window.location.assign("/")); }}>
          <p className="text-soft">Ton abonnement est arrêté immédiatement et toutes tes séries sont effacées. C’est définitif.</p>
          <div className="mt-5"><Field label={`Écris ${email} pour confirmer`}><input className="field" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} /></Field></div>
          <div className="mt-6 flex justify-end gap-2"><Button tone="secondary" onClick={() => setOpen(false)}>Annuler</Button><Button type="submit" tone="danger" disabled={pending || value.trim().toLowerCase() !== email.toLowerCase()}>Supprimer</Button></div>
        </form>
      </Dialog>
    </>
  );
}
