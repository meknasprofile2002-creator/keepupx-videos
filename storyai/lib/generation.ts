import "server-only";
import { after } from "next/server";
import type { Usage } from "@/lib/ai/provider";
import { dbError, toAppError } from "@/lib/errors";
import { adminClient } from "@/lib/supabase/server";

type Kind = "story" | "episode" | "assist";
type Work = (onProgress: (chars: number) => void) => Promise<{ usage: Usage; payload: Record<string, unknown> }>;

/**
 * Réserver → générer → enregistrer → débiter.
 * L’unité est réservée AVANT l’appel payant et rendue si quoi que ce soit échoue.
 * Le travail continue même si l’utilisateur ferme l’onglet (after) : il retrouvera
 * son résultat en revenant. Le flux renvoyé ne sert qu’à afficher l’avancement.
 */
export async function runGeneration(userId: string, kind: Kind, subject: string, work: Work): Promise<Response> {
  const db = adminClient();
  const { data: reservation, error } = await db.rpc("reserve_usage", { p_user: userId, p_kind: kind, p_subject: subject });
  if (error) return errorResponse(dbError(error));

  let send: (event: object) => void = () => {};
  let close = () => {};

  const job = (async () => {
    try {
      const { usage, payload } = await work((chars) => send({ type: "progress", chars }));
      const settled = await db.rpc("settle_usage", {
        p_id: reservation, p_ok: true, p_model: usage.model, p_input: usage.input, p_output: usage.output,
      });
      if (settled.error) console.error("[usage]", settled.error);
      send({ type: "done", ...payload });
    } catch (cause) {
      const failure = toAppError(cause);
      const settled = await db.rpc("settle_usage", { p_id: reservation, p_ok: false });
      if (settled.error) console.error("[usage]", settled.error);
      send({ type: "error", code: failure.code, message: failure.message });
    } finally {
      close();
    }
  })();
  after(() => job);

  const encoder = new TextEncoder();
  let ping: ReturnType<typeof setInterval>;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      send = (event) => {
        try { controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`)); } catch { /* client parti */ }
      };
      close = () => {
        clearInterval(ping);
        try { controller.close(); } catch { /* déjà fermé */ }
      };
      send({ type: "start" });
      ping = setInterval(() => send({ type: "ping" }), 10_000);
    },
    cancel() { clearInterval(ping); send = () => {}; close = () => {}; },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}

const STATUS: Record<string, number> = {
  UNAUTHENTICATED: 401, SUSPENDED: 403, FORBIDDEN: 403, FEATURE: 403, NOT_FOUND: 404, INVALID: 422, BUSY: 409,
  SERIES_LIMIT: 402, EPISODES_LIMIT: 402, QUOTA_EPISODE: 402, QUOTA_STORY: 402, QUOTA_ASSIST: 402, UNKNOWN: 500, BILLING: 502,
};

export function errorResponse(cause: unknown): Response {
  const error = toAppError(cause);
  return Response.json({ code: error.code, message: error.message }, { status: STATUS[error.code] ?? 400 });
}
