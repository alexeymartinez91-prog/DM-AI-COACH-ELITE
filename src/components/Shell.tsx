"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

const NAV = [
  { href: "/", label: "Dashboard", icon: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" },
  { href: "/profile", label: "Athlete Profile", icon: "M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm0 10c4 0 8 2 8 5v3H4v-3c0-3 4-5 8-5z" },
  { href: "/physique", label: "Physique Analysis", icon: "M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.4 7.2 16.9l.9-5.4L4.2 7.7l5.4-.8z" },
  { href: "/training", label: "AI Training Coach", icon: "M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12" },
  { href: "/logbook", label: "Training Logbook", icon: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h4" },
  { href: "/periodization", label: "Periodization", icon: "M4 5h16v14H4zM4 9h16M8 3v4M16 3v4" },
  { href: "/nutrition", label: "Nutrition Coach", icon: "M12 3c3 3 6 6.5 6 10a6 6 0 1 1-12 0c0-3.5 3-7 6-10z" },
  { href: "/competition", label: "Competition Prep", icon: "M8 21h8M12 17v4M6 3h12v4a6 6 0 0 1-12 0zM6 5H3a3 3 0 0 0 3 4M18 5h3a3 3 0 0 1-3 4" },
  { href: "/recovery", label: "Recovery Monitor", icon: "M3 12h4l2-5 4 10 2-5h6" },
  { href: "/supplements", label: "Supplement Intelligence", icon: "M10 3h4M11 3v5l-5 9a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-5-9V3" },
  { href: "/ai-coach", label: "AI Coach Central", icon: "M12 3a7 7 0 0 1 7 7c0 3-2 5-4 6v3H9v-3c-2-1-4-3-4-6a7 7 0 0 1 7-7z" },
  { href: "/checkin", label: "Weekly Check-In", icon: "M5 12l4 4L19 6" },
  { href: "/settings", label: "Configuración", icon: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <div className="min-h-screen bg-ink text-bone">
      {/* Sidebar escritorio */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-panel lg:flex">
        <div className="border-b border-line px-5 py-5">
          <p className="font-display text-lg font-black uppercase tracking-widest">Dark <span className="text-crimson">Muscle</span></p>
          <p className="text-[11px] uppercase tracking-[0.3em] text-muted">AI Coach</p>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Navegación principal">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={`mb-1 flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition ${isActive(item.href) ? "bg-blood/25 text-white border-l-2 border-crimson" : "text-muted hover:bg-panel2 hover:text-bone"}`}>
              <Icon d={item.icon} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="border-t border-line px-5 py-4 text-[11px] leading-relaxed text-muted">
          Herramienta de registro y educación general. No sustituye el consejo de un profesional sanitario ni de un entrenador titulado.
        </div>
      </aside>

      {/* Cabecera móvil */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-panel px-4 py-3 lg:hidden">
        <p className="font-display text-base font-black uppercase tracking-widest">Dark <span className="text-crimson">Muscle</span> <span className="text-muted">AI Coach</span></p>
        <Link href="/settings" className="text-xs uppercase tracking-widest text-muted">Ajustes</Link>
      </header>

      <main className="pb-24 lg:ml-64 lg:pb-10">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">{children}</div>
      </main>

      {/* Navegación móvil inferior */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex overflow-x-auto border-t border-line bg-panel lg:hidden" aria-label="Navegación móvil">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={`flex min-w-[72px] flex-col items-center gap-1 px-2 py-2 text-[10px] ${isActive(item.href) ? "text-crimson" : "text-muted"}`}>
            <Icon d={item.icon} />
            <span className="whitespace-nowrap">{item.label.split(" ")[0]}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
