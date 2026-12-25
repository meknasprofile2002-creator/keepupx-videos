import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortalButton } from "@/components/billing-buttons";
import { LogoutButton } from "@/components/account-forms";
import { Logo } from "@/components/ui/kit";
import { getProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Compte suspendu", robots: { index: false } };

export default async function Suspended() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (!profile.is_suspended) redirect("/dashboard");
  return (
    <main className="mx-auto max-w-lg px-5 py-24">
      <Logo />
      <h1 className="mt-12 text-3xl">Ton compte est suspendu</h1>
      <p className="mt-3 text-soft">{profile.suspended_reason ? `Motif : ${profile.suspended_reason}` : "Contacte l’assistance pour en connaître la raison."}</p>
      {profile.stripe_customer_id && <p className="mt-3 text-soft">La suspension n’arrête pas ton abonnement. Tu peux le résilier ici.</p>}
      <div className="mt-8 flex flex-wrap gap-2">{profile.stripe_customer_id && <PortalButton>Gérer mon abonnement</PortalButton>}<LogoutButton /></div>
    </main>
  );
}
