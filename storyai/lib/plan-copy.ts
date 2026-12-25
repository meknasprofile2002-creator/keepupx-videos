import { count } from "@/lib/format";
import { FEATURE_LABELS, type Feature, type Plan } from "@/lib/types";

/** Liste affichée pour une offre, déduite des limites réellement appliquées. */
export function planLines(p: Plan): string[] {
  return [
    p.max_series === null ? "Séries illimitées*" : count(p.max_series, "série"),
    `${count(p.max_episodes_month, "épisode")} par mois`,
    `Jusqu’à ${count(p.max_episodes_per_series, "épisode")} par série`,
    ...(Object.keys(FEATURE_LABELS) as Feature[])
      .filter((f) => p.features.includes(f) && !(f === "tiktok" && p.features.includes("tiktok_advanced")))
      .map((f) => FEATURE_LABELS[f]),
    ...(p.max_assists_month ? [`${count(p.max_assists_month, "storyboard ou aide TikTok", "storyboards ou aides TikTok")} par mois`] : []),
  ];
}
