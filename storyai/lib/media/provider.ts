import "server-only";

/**
 * Point d’extension pour la génération réelle d’images et de vidéos.
 *
 * Pour brancher un service : implémenter MediaProvider, l’ajouter à `providers`,
 * puis créer une route qui (1) vérifie l’offre, (2) réserve un crédit comme dans
 * lib/generation.ts, (3) insère une ligne media_jobs et appelle submit().
 * Un webhook ou une tâche planifiée appelle ensuite poll() et copie le fichier
 * dans Supabase Storage. La table media_jobs existe déjà.
 */
export type MediaKind = "image" | "video";
export type MediaRequest = {
  kind: MediaKind; prompt: string; aspectRatio: "9:16";
  /** Vidéo : image de départ (la vignette de la scène) et durée. */
  sourceImageUrl?: string; seconds?: number;
};
export type MediaStatus =
  | { state: "queued" | "running" }
  | { state: "succeeded"; url: string }
  | { state: "failed"; error: string };

export interface MediaProvider {
  readonly id: string;
  readonly kinds: readonly MediaKind[];
  submit(request: MediaRequest): Promise<{ jobId: string }>;
  poll(jobId: string): Promise<MediaStatus>;
}

const providers: MediaProvider[] = [];

export const mediaProvider = (kind: MediaKind): MediaProvider | null =>
  providers.find((p) => p.kinds.includes(kind)) ?? null;
