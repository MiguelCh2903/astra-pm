"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FileText, Calendar, Clock, FolderKanban, Tags } from "lucide-react";
import { cn } from "@/lib/utils";

const topIcons = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: FileText, label: "Notes", href: "/notes" },
  { icon: Calendar, label: "Calendar", href: "/calendar" },
];

const middleIcons = [
  { icon: FolderKanban, label: "Projects", href: "/projects" },
  { icon: Tags, label: "Tags", href: "/tags" },
  { icon: Clock, label: "Time", href: "/time" },
];

export function Sidebar() {
  const pathname = usePathname();

  const renderLink = (item: { icon: React.ElementType; label: string; href: string }) => {
    const active = pathname === item.href;
    return (
      <Link
        key={item.href}
        href={item.href}
        title={item.label}
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
          active
            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
        )}
      >
        <item.icon className="h-5 w-5" />
      </Link>
    );
  };

  return (
    <aside className="flex flex-col items-center gap-2 border-r border-border bg-card px-2 py-4">
      {/* Logo */}
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/30">
        <span className="text-lg font-black text-primary-foreground">A</span>
      </div>

      {/* Top navigation */}
      <div className="flex flex-col items-center gap-1">
        {topIcons.map(renderLink)}
      </div>

      <div className="my-2 h-px w-8 bg-border" />

      {/* Middle navigation */}
      <div className="flex flex-col items-center gap-1">
        {middleIcons.map(renderLink)}
      </div>
    </aside>
  );
}
