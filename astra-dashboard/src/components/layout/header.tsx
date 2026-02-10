"use client";

import { usePathname } from "next/navigation";

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/notes": "Notes",
  "/calendar": "Calendar",
  "/projects": "Projects",
  "/tags": "Tags",
  "/time": "Time Tracking",
};

export function Header() {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? "Astra";

  return (
    <header className="flex h-16 items-center justify-between border-b border-border px-6">
      <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      <div className="flex items-center gap-2">
        <div className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-rose-500 text-sm font-bold text-white">
          A
        </div>
      </div>
    </header>
  );
}
