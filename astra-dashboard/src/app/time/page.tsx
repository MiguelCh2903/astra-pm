"use client";

import { format, parseISO } from "date-fns";
import { Clock, Timer } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTimeEntries } from "@/hooks/use-time-entries";

function formatDuration(minutes: number | null): string {
  if (minutes === null) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export default function TimePage() {
  const { data, isLoading } = useTimeEntries({ limit: 100 });
  const entries = data?.data ?? [];

  const running = entries.find((e) => !e.endTime);
  const completed = entries.filter((e) => e.endTime);

  const totalMinutes = completed.reduce((s, e) => s + (e.durationMinutes ?? 0), 0);

  // Group completed entries by day
  const grouped = completed.reduce<Record<string, typeof entries>>((acc, entry) => {
    const key = entry.startTime.slice(0, 10);
    if (!acc[key]) acc[key] = [];
    acc[key].push(entry);
    return acc;
  }, {});

  const days = Object.keys(grouped).sort().reverse();

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Summary */}
        <div className="flex items-center gap-6">
          <div>
            <p className="text-3xl font-black text-foreground">{formatDuration(totalMinutes)}</p>
            <p className="text-sm text-muted-foreground">total logged</p>
          </div>
          {running && (
            <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-2">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium text-primary">Timer running</span>
              <span className="text-sm text-muted-foreground">
                — {running.task?.title || running.description || "Unknown task"}
              </span>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
            <Clock className="h-12 w-12 opacity-30" />
            <p className="text-sm">No time entries yet. Start a timer via MCP.</p>
          </div>
        ) : (
          days.map((day) => {
            const dayEntries = grouped[day];
            const dayTotal = dayEntries.reduce((s, e) => s + (e.durationMinutes ?? 0), 0);
            return (
              <div key={day}>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">
                    {format(parseISO(day), "EEEE, MMMM d")}
                  </h3>
                  <span className="text-sm text-muted-foreground">{formatDuration(dayTotal)}</span>
                </div>
                <Card>
                  <CardContent className="divide-y divide-border p-0">
                    {dayEntries.map((entry) => (
                      <div key={entry.id} className="flex items-center gap-4 px-4 py-3">
                        <Timer className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {entry.task?.title || entry.description || "Unknown task"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(parseISO(entry.startTime), "HH:mm")}
                            {entry.endTime && ` → ${format(parseISO(entry.endTime), "HH:mm")}`}
                          </p>
                        </div>
                        <span className="text-sm font-medium text-foreground shrink-0">
                          {formatDuration(entry.durationMinutes)}
                        </span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            );
          })
        )}
      </div>
    </DashboardShell>
  );
}
