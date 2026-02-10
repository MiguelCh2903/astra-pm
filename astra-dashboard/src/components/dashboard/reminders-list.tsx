"use client";

import { format, formatDistanceToNow, parseISO } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/hooks/use-dashboard";

export function RemindersList() {
  const { data, isLoading } = useDashboard();

  const events = data?.upcoming_events ?? [];

  const items = events.slice(0, 3).map((e) => ({
    time: format(parseISO(e.startTime), "hh:mm a"),
    amPm: format(parseISO(e.startTime), "a").toUpperCase(),
    relativeTime: formatDistanceToNow(parseISO(e.startTime), { addSuffix: true }),
    title: e.title,
  }));

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Reminders</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))
        ) : items.length === 0 ? (
          <p className="text-sm text-center text-muted-foreground py-2">No upcoming reminders</p>
        ) : (
          items.map((item, i) => (
            <div key={i} className="rounded-xl bg-secondary/50 p-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] text-muted-foreground font-medium">
                    {item.amPm}
                  </span>
                  <p className="text-lg font-bold text-foreground leading-tight">{item.time}</p>
                </div>
                <span className="text-[10px] text-muted-foreground mt-1">{item.relativeTime}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground line-clamp-1">{item.title}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
