import type { Metadata } from "next";
import { DeleteAccount, EmailForm, LogoutButton, ProfileForm } from "@/components/account-forms";
import { NewPassword } from "@/components/auth-forms";
import { PageHead } from "@/components/ui/kit";
import { requireProfile } from "@/lib/auth";
import { day } from "@/lib/format";

export const metadata: Metadata = { title: "Compte" };

export default async function Settings() {
  const profile = await requireProfile();
  const row = "grid gap-4 border-t border-line py-8 md:grid-cols-[240px_1fr] md:gap-10";
  return (
    <div className="max-w-3xl">
      <PageHead title="Compte" sub={`Membre depuis le ${day(profile.created_at)}.`} />
      <section className={row}><h2 className="text-lg">Profil</h2><ProfileForm key={profile.display_name} name={profile.display_name} /></section>
      <section className={row}><h2 className="text-lg">E-mail</h2><EmailForm key={profile.email} email={profile.email} /></section>
      <section className={row}><h2 className="text-lg">Mot de passe</h2><NewPassword /></section>
      <section className={row}><h2 className="text-lg">Session</h2><div><LogoutButton /></div></section>
      <section className={row}><div><h2 className="text-lg">Suppression</h2><p className="mt-1 text-sm text-mute">Efface le compte et toutes ses données.</p></div><div><DeleteAccount email={profile.email} /></div></section>
    </div>
  );
}
