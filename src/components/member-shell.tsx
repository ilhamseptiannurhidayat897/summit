import Link from "next/link";
import type { ReactNode } from "react";

export type MemberSection = "beranda" | "jelajah" | "rencana" | "jurnal" | "profil" | null;

const navigation: Array<{ id: MemberSection; label: string; href: string; icon: "home" | "explore" | "plan" | "journal" | "profile" }> = [
  { id: "beranda", label: "Beranda", href: "/anggota", icon: "home" },
  { id: "jelajah", label: "Jelajah", href: "/jelajah", icon: "explore" },
  { id: "rencana", label: "Rencana", href: "/rencana", icon: "plan" },
  { id: "jurnal", label: "Jurnal", href: "/jurnal", icon: "journal" },
  { id: "profil", label: "Profil", href: "/profil", icon: "profile" },
];

function NavigationIcon({ name }: { name: (typeof navigation)[number]["icon"] }) {
  const paths: Record<(typeof navigation)[number]["icon"], ReactNode> = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></>,
    explore: <><circle cx="12" cy="12" r="9" /><path d="m15.8 8.2-2.4 5.2-5.2 2.4 2.4-5.2 5.2-2.4Z" /></>,
    plan: <><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M7.5 3v4M16.5 3v4M3.5 10h17M8 14h3M8 17h6" /></>,
    journal: <><path d="M6 3.5h12a2 2 0 0 1 2 2V21l-8-4-8 4V5.5a2 2 0 0 1 2-2Z" /><path d="M9 8h6M9 11h6" /></>,
    profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function MemberShell({ active, children }: { active: MemberSection; children: ReactNode }) {
  return (
    <div className="member-app">
      <header className="member-header">
        <Link className="member-brand" href="/anggota" aria-label="SUMMIT, buka beranda">
          <span className="member-brand-mark" aria-hidden="true">▲</span><span>SUMMIT</span>
        </Link>
        <nav className="member-desktop-nav" aria-label="Navigasi utama">
          {navigation.map((item) => (
            <Link key={item.id} href={item.href} aria-current={active === item.id ? "page" : undefined} className={active === item.id ? "member-nav-link is-active" : "member-nav-link"}>
              {item.label}
            </Link>
          ))}
        </nav>
        <span className="member-tagline">Your Journey, Better Prepared.</span>
      </header>
      <main className="member-main">{children}</main>
      <nav className="member-bottom-nav" aria-label="Navigasi utama">
        {navigation.map((item) => (
          <Link key={item.id} href={item.href} aria-current={active === item.id ? "page" : undefined} className={active === item.id ? "member-bottom-link is-active" : "member-bottom-link"}>
            <span className="member-nav-icon"><NavigationIcon name={item.icon} /></span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
