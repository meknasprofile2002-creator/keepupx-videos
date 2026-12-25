import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { safeNext } from "@/lib/auth-messages";
import { userClient } from "@/lib/supabase/server";

const TYPES: EmailOtpType[] = ["signup", "email", "recovery", "email_change", "invite", "magiclink"];

/** Arrivée des liens reçus par e-mail (code PKCE, ou token_hash si le modèle d’e-mail l’utilise). */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const auth = (await userClient()).auth;
  const code = q.get("code"), token = q.get("token_hash"), type = TYPES.find((t) => t === q.get("type"));
  const result = code ? await auth.exchangeCodeForSession(code) : token && type ? await auth.verifyOtp({ token_hash: token, type }) : null;
  redirect(result && !result.error ? safeNext(q.get("next")) : "/login?error=lien");
}
