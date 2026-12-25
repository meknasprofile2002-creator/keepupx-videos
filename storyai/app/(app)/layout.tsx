import type { Metadata } from "next";
import { AppNav } from "@/components/app-nav";
import { getEntitlements, requireProfile } from "@/lib/auth";
import { creditsLeft } from "@/lib/format";

export const metadata: Metadata = { robots: { index: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();
  const entitlements = await getEntitlements(profile.id);
  return (
    <div className="md:flex">
      <AppNav email={profile.email} isAdmin={profile.role === "admin"} credits={creditsLeft(entitlements)} />
      <main className="min-w-0 flex-1 px-4 pb-28 pt-6 md:px-10 md:pb-16 md:pt-10"><div className="mx-auto max-w-6xl">{children}</div></main>
    </div>
  );
}
