import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminTabs } from "@/components/admin-tabs";
import { requireProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Administration" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if ((await requireProfile()).role !== "admin") notFound();
  return <><h1 className="mb-5 text-3xl">Administration</h1><AdminTabs />{children}</>;
}
