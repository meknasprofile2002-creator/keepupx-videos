import "@fontsource-variable/hanken-grotesk/index.css";
import "@fontsource-variable/big-shoulders/index.css";
import "@fontsource/courier-prime/400.css";
import "@fontsource/courier-prime/700.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { ToastHost } from "@/components/ui/toast";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "StoryAI — Crée ta série avec l’IA", template: "%s — StoryAI" },
  description: "Crée tes personnages, écris tes épisodes et construis ton propre univers cinématographique en quelques minutes. Pour TikTok, Reels et Shorts.",
  openGraph: { type: "website", locale: "fr_FR", siteName: "StoryAI" },
};
export const viewport: Viewport = { themeColor: "#09090e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-dvh">
        {children}
        <ToastHost />
      </body>
    </html>
  );
}
