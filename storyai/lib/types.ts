import { z } from "zod";

export const GENRES = ["horreur", "thriller", "science-fiction", "romance", "action", "fantastique", "drame"] as const;
export type Genre = (typeof GENRES)[number];
export const GENRE_LABELS: Record<Genre, string> = {
  horreur: "Horreur", thriller: "Thriller", "science-fiction": "Science-fiction", romance: "Romance",
  action: "Action", fantastique: "Fantastique", drame: "Drame",
};
export const DURATIONS = [30, 60, 90, 120, 180] as const;

export type Feature =
  | "characters" | "storyboard" | "export" | "tiktok" | "media_prompts" | "tiktok_advanced" | "projects";
export const FEATURE_LABELS: Record<Feature, string> = {
  characters: "Fiches personnages complètes",
  storyboard: "Storyboard scène par scène",
  export: "Export des scripts",
  tiktok: "Description, hashtags et titres TikTok",
  media_prompts: "Prompts d’images et de vidéos",
  tiktok_advanced: "Outils TikTok avancés : accroches, rythme, cliffhangers",
  projects: "Séries classées par projet",
};

export type Plan = {
  id: "free" | "creator" | "pro";
  name: string; tagline: string; price_cents: number; currency: string;
  max_series: number | null; max_episodes_month: number; max_stories_month: number; max_assists_month: number;
  max_episodes_per_series: number; features: Feature[]; is_active: boolean; sort: number;
};

export type Entitlements = {
  plan: Plan; bonus_credits: number; series_count: number; episodes_used: number; stories_used: number;
  assists_used: number; episodes_total: number; resets_at: string;
};

export type Series = {
  id: string; user_id: string; title: string; genre: Genre; idea: string; tone: string; logline: string; synopsis: string;
  arc_beginning: string; arc_middle: string; arc_end: string; visual_style: string; alt_titles: string[];
  episode_seconds: number; project: string; created_at: string; updated_at: string;
};

export type Character = {
  id: string; series_id: string; position: number; name: string; role: string; appearance: string; clothing: string;
  personality: string; backstory: string; voice: string; visual_tag: string;
};

const short = z.string().max(500);
const long = z.string().max(4000);

export const beatSchema = z.object({
  heading: short, visual: long, camera: long, action: long,
  dialogue: z.array(z.object({ character: z.string().max(80), line: z.string().max(1000), delivery: z.string().max(300) })).max(60),
});
export type Beat = z.infer<typeof beatSchema>;

export const tiktokSchema = z.object({
  description: long,
  hashtags: z.array(z.string().max(80)).max(30),
  titles: z.array(short).max(20),
  hooks: z.array(short).max(20).default([]),
  pacing: long.default(""),
  duration: long.default(""),
  cliffhangers: z.array(short).max(20).default([]),
});
export type Tiktok = z.infer<typeof tiktokSchema>;

export type Episode = {
  id: string; series_id: string; number: number; title: string; outline: string; hook: string; beats: Beat[];
  cliffhanger: string; recap: string; tiktok: Tiktok | null; is_written: boolean; generated_at: string | null; updated_at: string;
};

export type Scene = {
  id: string; episode_id: string; position: number; title: string; description: string; camera: string; sound: string;
  dialogue: string; seconds: number; image_prompt: string; video_prompt: string;
};

export type Subscription = {
  user_id: string; stripe_subscription_id: string; plan_id: Plan["id"]; status: string; price_cents: number;
  current_period_end: string | null; cancel_at_period_end: boolean;
};

export type Profile = {
  id: string; email: string; display_name: string; role: "user" | "admin"; is_suspended: boolean;
  suspended_reason: string | null; bonus_credits: number; stripe_customer_id: string | null; created_at: string;
};
