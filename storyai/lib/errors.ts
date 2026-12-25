/** Erreurs métier : seules celles-ci voient leur message affiché à l’utilisateur. */
const MESSAGES = {
  UNAUTHENTICATED: "Ta session a expiré. Reconnecte-toi.",
  SUSPENDED: "Ce compte est suspendu.",
  FORBIDDEN: "Tu n’as pas accès à cette action.",
  NOT_FOUND: "Élément introuvable.",
  INVALID: "Certains champs sont invalides.",
  BUSY: "Une génération est déjà en cours pour cet élément.",
  SERIES_LIMIT: "Tu as atteint le nombre de séries de ton offre. Supprime une série ou change d’offre.",
  EPISODES_LIMIT: "Tu as atteint le nombre d’épisodes par série de ton offre.",
  QUOTA_EPISODE: "Tu as utilisé tous tes épisodes du mois. Change d’offre pour continuer maintenant.",
  QUOTA_STORY: "Tu as atteint le nombre de créations de séries autorisé ce mois-ci.",
  QUOTA_ASSIST: "Tu as atteint le nombre de storyboards et d’aides TikTok autorisé ce mois-ci.",
  FEATURE: "Cette fonctionnalité n’est pas incluse dans ton offre.",
  AI_REFUSED: "L’IA a refusé cette demande. Reformule ton idée ; aucun crédit n’a été débité.",
  AI_BUSY: "Le service d’IA est saturé. Réessaie dans une minute ; aucun crédit n’a été débité.",
  AI_FAILED: "La génération a échoué. Réessaie ; aucun crédit n’a été débité.",
  BILLING: "Le service de paiement n’a pas répondu. Réessaie dans un instant.",
  ALREADY_SUBSCRIBED: "Tu as déjà un abonnement : change d’offre depuis la page Abonnement.",
  PLAN_UNAVAILABLE: "Cette offre n’est pas disponible à l’achat pour le moment.",
  UNKNOWN: "Une erreur est survenue. Réessaie.",
} as const;

export type ErrorCode = keyof typeof MESSAGES;

export class AppError extends Error {
  constructor(readonly code: ErrorCode, message?: string) {
    super(message ?? MESSAGES[code]);
  }
}

/** Traduit une erreur Postgres levée par nos fonctions SQL (raise exception 'CODE'). */
export function dbError(error: { message: string }): AppError {
  if (error.message in MESSAGES) return new AppError(error.message as ErrorCode);
  console.error("[db]", error);
  return new AppError("UNKNOWN");
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  console.error(error);
  return new AppError("UNKNOWN");
}
