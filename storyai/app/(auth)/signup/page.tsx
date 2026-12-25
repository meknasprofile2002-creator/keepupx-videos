import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignupForm } from "@/components/auth-forms";
import { getProfile } from "@/lib/auth";
import { safeNext } from "@/lib/auth-messages";

export const metadata: Metadata = { title: "Créer un compte" };

export default async function Signup({ searchParams }: PageProps<"/signup">) {
  const q = await searchParams;
  const next = safeNext(typeof q.next === "string" ? q.next : null);
  if (await getProfile()) redirect(next);
  return <SignupForm next={next} />;
}
