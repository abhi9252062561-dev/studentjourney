"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Home, ImagePlus, Sparkles, TimerReset } from "lucide-react";
import { cn } from "@/lib/ui";

const navItems = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/weekly-checkin", label: "Check-in", icon: TimerReset },
  { href: "/upload", label: "Upload", icon: ImagePlus },
  { href: "/timeline", label: "Timeline", icon: BarChart3 },
  { href: "/insights", label: "Insights", icon: Sparkles }
];

type AppShellProps = {
  children: React.ReactNode;
  title?: string;
  eyebrow?: string;
};

export function AppShell({ children, title = "Ishvi", eyebrow }: AppShellProps) {
  const pathname = usePathname();

  return (
    <main className="mobile-shell px-4 pb-28 pt-4">
      <header className="mb-5 flex items-center justify-between">
        <div>
          {eyebrow ? (
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.22em] text-orange-500">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-2xl font-black tracking-[-0.04em] text-stone-900">{title}</h1>
        </div>
        <div className="grid h-12 w-12 place-items-center rounded-3xl bg-white/80 text-2xl shadow-lg shadow-orange-100">
          🌱
        </div>
      </header>

      {children}

      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[440px] px-3 pb-3">
        <div className="soft-card grid grid-cols-5 rounded-[2rem] p-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-3xl px-2 py-2 text-[0.68rem] font-bold transition",
                  active
                    ? "bg-orange-500 text-white shadow-lg shadow-orange-200"
                    : "text-stone-500 hover:bg-white/70"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </main>
  );
}
