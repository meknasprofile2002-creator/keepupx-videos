import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";

export type Usage = { model: string; input: number; output: number };
export type StructuredRequest<T extends z.ZodType> = {
  system: string; prompt: string; schema: T; maxTokens: number;
  /** Nombre de caractères déjà reçus, pour l’indicateur de progression. */
  onProgress?: (chars: number) => void;
};
export type StructuredResult<T> = { data: T; usage: Usage };

/** Seule porte d’entrée vers un modèle de langage : en changer ne touche que ce fichier. */
export async function generateStructured<T extends z.ZodType>(req: StructuredRequest<T>): Promise<StructuredResult<z.infer<T>>> {
  const client = new Anthropic({ apiKey: env.aiKey, baseURL: env.aiBaseUrl, authToken: null, timeout: 240_000, maxRetries: 1 });
  // Sans la fonction `parse` du SDK : sur un refus ou une coupure, elle échouerait avant
  // que l’on puisse lire stop_reason. On valide nous-mêmes, une fois la réponse complète.
  const { type, schema } = betaZodOutputFormat(req.schema);
  try {
    const stream = client.beta.messages.stream({
      model: env.aiModel,
      max_tokens: req.maxTokens,
      system: req.system,
      messages: [{ role: "user", content: req.prompt }],
      output_config: { effort: "medium", format: { type, schema } },
      // Si le modèle décline une scène sombre mais légitime, un modèle de repli prend le relais.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    let chars = 0;
    stream.on("text", (delta) => req.onProgress?.((chars += delta.length)));
    const message = await stream.finalMessage();

    if (message.stop_reason === "refusal") throw new AppError("AI_REFUSED");
    if (message.stop_reason !== "end_turn") {
      console.error("[ia] réponse inutilisable", message.stop_reason);
      throw new AppError("AI_FAILED");
    }
    // Après un repli vers un autre modèle, la réponse valide est le dernier bloc de texte.
    const text = message.content.findLast((block) => block.type === "text")?.text ?? "";
    return {
      data: req.schema.parse(JSON.parse(text)),
      usage: { model: message.model, input: message.usage.input_tokens, output: message.usage.output_tokens },
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error("[ia]", error instanceof Anthropic.APIError ? `${error.status} ${error.message}` : error);
    if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.InternalServerError) {
      throw new AppError("AI_BUSY");
    }
    throw new AppError("AI_FAILED");
  }
}
