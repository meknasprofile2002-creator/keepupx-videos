import "server-only";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";

/** Une mise en page ne protège pas ses pages : chaque page d’administration revérifie. */
export async function requireAdmin() {
  const profile = await requireProfile();
  if (profile.role !== "admin") notFound();
  return profile;
}

export const STATUS_LABELS: Record<string, string> = {
  active: "Actif", trialing: "Essai", past_due: "Paiement en échec", unpaid: "Impayé", canceled: "Résilié", paused: "En pause",
  incomplete: "Incomplet", incomplete_expired: "Expiré",
};
