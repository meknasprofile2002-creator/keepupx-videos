import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NewPassword } from "@/components/auth-forms";
import { getProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Nouveau mot de passe" };
export default async function Reset() {
  if (!(await getProfile())) redirect("/login?error=lien");
  return <><h1 className="mb-8 text-3xl">Choisis un nouveau mot de passe</h1><NewPassword next="/dashboard" /></>;
}
