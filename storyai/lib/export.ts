import type { Character, Episode, Scene, Series } from "@/lib/types";
import { GENRE_LABELS } from "@/lib/types";

export type ExportData = { series: Series; characters: Character[]; episodes: (Episode & { scenes: Scene[] })[] };

export function toMarkdown({ series, characters, episodes }: ExportData): string {
  const out: string[] = [];
  const add = (...lines: string[]) => out.push(...lines, "");
  const field = (label: string, value: string) => { if (value.trim()) add(`**${label}** : ${value.trim()}`); };

  add(`# ${series.title}`, `*${GENRE_LABELS[series.genre]} · ${episodes.length} épisode(s) · ${series.episode_seconds} s*`);
  add(series.logline);
  if (series.synopsis) add("## Synopsis", "", series.synopsis);
  field("Style visuel", series.visual_style);
  if (characters.length) {
    add("## Personnages");
    for (const c of characters) {
      add(`### ${c.name}${c.role ? ` — ${c.role}` : ""}`);
      field("Physique", c.appearance); field("Vêtements", c.clothing); field("Personnalité", c.personality);
      field("Histoire", c.backstory); field("Voix", c.voice); field("Empreinte visuelle", c.visual_tag);
    }
  }
  for (const e of episodes) {
    add(`## Épisode ${e.number} — ${e.title}`);
    if (!e.is_written) { add(`*À écrire.* ${e.outline}`); continue; }
    field("Accroche (0–3 s)", e.hook);
    e.beats.forEach((b, i) => {
      add(`### ${i + 1}. ${b.heading}`);
      field("Visuel", b.visual); field("Caméra", b.camera);
      if (b.action) add(b.action);
      for (const d of b.dialogue) add(`> **${d.character.toUpperCase()}**${d.delivery ? ` *(${d.delivery})*` : ""} — ${d.line}`);
    });
    field("Cliffhanger", e.cliffhanger);
    if (e.scenes.length) {
      add("### Storyboard");
      for (const s of e.scenes) {
        add(`#### Plan ${s.position} — ${s.title} (${s.seconds} s)`, "", s.description);
        field("Caméra", s.camera); field("Son", s.sound); field("Dialogue", s.dialogue);
        field("Prompt image", s.image_prompt); field("Prompt vidéo", s.video_prompt);
      }
    }
    if (e.tiktok) {
      add("### TikTok", "", e.tiktok.description);
      if (e.tiktok.hashtags.length) add(e.tiktok.hashtags.join(" "));
    }
  }
  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

export const toText = (data: ExportData) =>
  toMarkdown(data).replace(/^#+ /gm, "").replace(/^> /gm, "    ").replace(/\*+/g, "");

export const fileName = (title: string) =>
  title.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "serie";
