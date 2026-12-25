"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Field } from "@/components/ui/kit";
import { toast } from "@/components/ui/toast";
import { authMessage } from "@/lib/auth-messages";
import { browserClient } from "@/lib/supabase/browser";

const callback = (next: string) => `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
const Problem = ({ text }: { text: string }) => text ? <p role="alert" className="rounded-lg border border-bad/40 px-3 py-2.5 text-[15px]">{text}</p> : null;
const link = "font-medium text-violet-lit hover:underline";

export function LoginForm({ next, problem }: { next: string; problem: string }) {
  const [error, setError] = useState(problem);
  const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-4" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setError("");
      const f = new FormData(e.currentTarget);
      const { error } = await browserClient().auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
      if (error) { setError(authMessage(error)); setBusy(false); return; }
      window.location.assign(next);
    }}>
      <Problem text={error} />
      <Field label="E-mail"><input className="field" name="email" type="email" required autoComplete="email" /></Field>
      <Field label="Mot de passe"><input className="field" name="password" type="password" required autoComplete="current-password" /></Field>
      <Button type="submit" className="w-full" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</Button>
      <p className="flex justify-between text-[15px]"><Link href="/forgot-password" className={link}>Mot de passe oublié</Link><Link href="/signup" className={link}>Créer un compte</Link></p>
    </form>
  );
}

export function SignupForm({ next }: { next: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  if (sent) return (
    <div role="status">
      <h1 className="text-3xl">Vérifie ta boîte mail</h1>
      <p className="mt-3 text-soft">Un lien de confirmation est parti vers <span className="text-text">{sent}</span>. Ouvre-le dans ce navigateur pour activer ton compte.</p>
      <Button tone="secondary" className="mt-6" disabled={busy} onClick={async () => {
        setBusy(true);
        const { error } = await browserClient().auth.resend({ type: "signup", email: sent, options: { emailRedirectTo: callback(next) } });
        setBusy(false);
        if (error) toast.bad(authMessage(error)); else toast.ok("E-mail renvoyé");
      }}>Renvoyer l’e-mail</Button>
    </div>
  );
  return (
    <>
      <h1 className="text-3xl">Crée ton compte</h1>
      <p className="mb-8 mt-2 text-soft">Gratuit, sans carte bancaire.</p>
      <form className="space-y-4" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setError("");
        const f = new FormData(e.currentTarget);
        const email = String(f.get("email"));
        const { data, error } = await browserClient().auth.signUp({
          email, password: String(f.get("password")),
          options: { emailRedirectTo: callback(next), data: { display_name: String(f.get("name")) } },
        });
        if (error) { setError(authMessage(error)); setBusy(false); return; }
        if (data.session) { window.location.assign(next); return; }
        setSent(email); setBusy(false);
      }}>
        <Problem text={error} />
        <Field label="Prénom ou pseudo"><input className="field" name="name" maxLength={80} autoComplete="nickname" /></Field>
        <Field label="E-mail"><input className="field" name="email" type="email" required autoComplete="email" /></Field>
        <Field label="Mot de passe" hint="8 caractères au minimum."><input className="field" name="password" type="password" required minLength={8} autoComplete="new-password" /></Field>
        <label className="flex gap-3 text-[15px] text-soft"><input type="checkbox" required className="mt-1 size-4 accent-violet" /><span>J’accepte les <Link href="/legal/conditions" className={link} target="_blank">conditions d’utilisation</Link> et la <Link href="/legal/confidentialite" className={link} target="_blank">politique de confidentialité</Link>.</span></label>
        <Button type="submit" className="w-full" disabled={busy}>{busy ? "Création…" : "Créer mon compte"}</Button>
        <p className="text-[15px] text-soft">Déjà inscrit ? <Link href="/login" className={link}>Se connecter</Link></p>
      </form>
    </>
  );
}

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (sent) return <p role="status" className="text-soft">Si un compte existe avec cette adresse, un lien vient de partir. Ouvre-le dans ce navigateur.</p>;
  return (
    <form className="space-y-4" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      const { error } = await browserClient().auth.resetPasswordForEmail(String(new FormData(e.currentTarget).get("email")), { redirectTo: callback("/reset-password") });
      setBusy(false);
      if (error) setError(authMessage(error)); else setSent(true);
    }}>
      <Problem text={error} />
      <Field label="E-mail"><input className="field" name="email" type="email" required autoComplete="email" /></Field>
      <Button type="submit" className="w-full" disabled={busy}>Recevoir le lien</Button>
      <p className="text-[15px]"><Link href="/login" className={link}>Retour à la connexion</Link></p>
    </form>
  );
}

export function NewPassword({ next }: { next?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-4" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      const form = e.currentTarget;
      const { error } = await browserClient().auth.updateUser({ password: String(new FormData(form).get("password")) });
      setBusy(false);
      if (error) { toast.bad(authMessage(error)); return; }
      form.reset(); toast.ok("Mot de passe modifié");
      if (next) router.push(next);
    }}>
      <Field label="Nouveau mot de passe" hint="8 caractères au minimum."><input className="field" name="password" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <Button type="submit" tone={next ? "primary" : "secondary"} disabled={busy}>Changer le mot de passe</Button>
    </form>
  );
}
