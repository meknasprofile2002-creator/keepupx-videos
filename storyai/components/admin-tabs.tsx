"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Administration" className="mb-8 flex gap-6 overflow-x-auto border-b border-line">
      {[["/admin", "Statistiques"], ["/admin/users", "Utilisateurs"], ["/admin/payments", "Abonnements et revenus"], ["/admin/plans", "Offres"]].map(([href, label]) => (
        <Link key={href} href={href!} aria-current={path === href ? "page" : undefined} className={`whitespace-nowrap border-b-2 pb-3 text-[15px] font-medium ${path === href ? "border-violet-lit text-text" : "border-transparent text-mute hover:text-text"}`}>{label}</Link>
      ))}
    </nav>
  );
}
