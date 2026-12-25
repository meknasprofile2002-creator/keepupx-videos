const MESSAGES: Record<string, string> = {
  invalid_credentials: "Adresse ou mot de passe incorrect.",
  email_not_confirmed: "Confirme d’abord ton adresse avec le lien reçu par e-mail.",
  user_already_exists: "Un compte existe déjà avec cette adresse. Connecte-toi.",
  email_exists: "Cette adresse est déjà utilisée.",
  weak_password: "Mot de passe trop faible : 8 caractères au minimum.",
  same_password: "Choisis un mot de passe différent de l’ancien.",
  over_email_send_rate_limit: "Trop d’e-mails envoyés. Réessaie dans quelques minutes.",
  over_request_rate_limit: "Trop de tentatives. Réessaie dans quelques minutes.",
  email_address_invalid: "Cette adresse e-mail n’est pas valide.",
  session_expired: "Ta session a expiré. Reconnecte-toi.",
};
export const authMessage = (error: { code?: string }) => MESSAGES[error.code ?? ""] ?? "Une erreur est survenue. Réessaie.";

/** N’autorise que les chemins internes, pour empêcher les redirections piégées. */
export const safeNext = (next: string | null | undefined) =>
  next && /^\/(?![/\\])[\w\-./?=&%]*$/.test(next) ? next : "/dashboard";
