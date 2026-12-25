"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function EpisodeTabs({ base }: { base: string }) {
  const path = usePathname();
  return (
    <nav aria-label="Épisode" className="mb-8 mt-6 flex gap-6 border-b border-line">
      {[["", "Script"], ["/storyboard", "Storyboard"], ["/tiktok", "TikTok"]].map(([suffix, label]) => {
        const on = path === base + suffix;
        return <Link key={label} href={base + suffix} aria-current={on ? "page" : undefined} className={`-mb-px border-b-2 pb-3 text-[15px] font-medium transition-colors ${on ? "border-violet-lit text-text" : "border-transparent text-mute hover:text-text"}`}>{label}</Link>;
      })}
    </nav>
  );
}
