import type { Metadata } from "next";
import { ForgotForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Mot de passe oublié" };
export default function Forgot() {
  return <><h1 className="text-3xl">Mot de passe oublié</h1><p className="mb-8 mt-2 text-soft">Reçois un lien pour en choisir un nouveau.</p><ForgotForm /></>;
}
