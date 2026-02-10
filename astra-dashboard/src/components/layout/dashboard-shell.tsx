import type { ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";

export function DashboardShell({
  children,
  rightPanel,
}: {
  children: ReactNode;
  rightPanel?: ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
      {rightPanel && (
        <aside className="flex w-[280px] shrink-0 flex-col gap-4 overflow-auto border-l border-border p-4 bg-card/30">
          {rightPanel}
        </aside>
      )}
    </div>
  );
}
