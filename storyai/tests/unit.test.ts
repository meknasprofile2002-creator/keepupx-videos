import { describe, expect, it } from "vitest";
import { lockCharacters } from "@/lib/ai/writers";
import { safeNext } from "@/lib/auth-messages";
import { fileName, toMarkdown, toText } from "@/lib/export";
import type { Character, Episode, Series } from "@/lib/types";

const nora = { name: "Nora", role: "Gardienne", visual_tag: "short black hair, scar", appearance: "", clothing: "", personality: "", backstory: "", voice: "" } as Character;

describe("cohérence des personnages", () => {
  it("recopie la description exacte des seuls personnages présents", () => {
    const out = lockCharacters("Nora opens the lift", [" nora "], [nora, { ...nora, name: "Elias", visual_tag: "red beard" }], "teal night");
    expect(out).toContain("Nora: short black hair, scar");
    expect(out).not.toContain("red beard");
    expect(out).toContain("Vertical 9:16.");
  });
});

describe("redirections", () => {
  it("n'accepte que des chemins internes", () => {
    for (const bad of ["https://evil.tld", "//evil.tld", "/\\evil.tld", "javascript:alert(1)", "", null]) expect(safeNext(bad)).toBe("/dashboard");
    expect(safeNext("/billing?ok=1")).toBe("/billing?ok=1");
  });
});

describe("export", () => {
  const series = { title: "Été : l'Étage 7 !", genre: "horreur", logline: "Pitch", synopsis: "Synopsis", visual_style: "", episode_seconds: 60 } as Series;
  const episode = { number: 1, title: "3 h 07", is_written: true, hook: "Une main", cliffhanger: "Fin", outline: "", tiktok: null, scenes: [],
    beats: [{ heading: "INT. HALL", visual: "Vide", camera: "Fixe", action: "Elle avance.", dialogue: [{ character: "Nora", line: "Qui est là ?", delivery: "bas" }] }] } as unknown as Episode & { scenes: [] };
  it("contient script, personnages et noms de fichiers propres", () => {
    const md = toMarkdown({ series, characters: [nora], episodes: [episode] });
    for (const part of ["Une main", "INT. HALL", "**NORA**", "Qui est là ?", "Cliffhanger", "Gardienne"]) expect(md).toContain(part);
    expect(toText({ series, characters: [], episodes: [episode] })).not.toMatch(/[#*]/);
    expect(fileName(series.title)).toBe("ete-l-etage-7");
  });
});
