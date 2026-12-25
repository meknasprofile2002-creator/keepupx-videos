import { createBrowserClient } from "@supabase/ssr";

/** Sert uniquement à l’authentification : toutes les données passent par le serveur. */
export const browserClient = () =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
