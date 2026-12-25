import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";
import { safeNext } from "@/lib/auth-messages";

export const metadata: Metadata = { title: "Connexion" };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Login({ searchParams }: PageProps<"/login">) {
  const q = await searchParams;
  return <><h1 className="mb-8 text-3xl">Content de te revoir</h1><LoginForm next={safeNext(one(q.next))} problem={q.error ? "Ce lien a expiré ou a déjà servi. Connecte-toi ou demande un nouveau lien." : ""} /></>;
}
