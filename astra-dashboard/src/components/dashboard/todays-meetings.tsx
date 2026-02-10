"use client";

import { format, parseISO } from "date-fns";
import { Video } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvents } from "@/hooks/use-events";

export function TodaysMeetings() {
  const today = new Date();
  const from = format(today, "yyyy-MM-dd") + "T00:00:00.000Z";
  const to = format(today, "yyyy-MM-dd") + "T23:59:59.999Z";
  const { data, isLoading } = useEvents({ from, to, limit: 6 });

  const meetings = data?.data ?? [];

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          Today&apos;s meetings{" "}
          <span className="ml-1 text-muted-foreground font-normal text-sm">
            {meetings.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : meetings.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No meetings today</p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {meetings.map((event) => (
              <div key={event.id} className="rounded-xl bg-secondary/50 p-3">
                <div className="flex items-start justify-between gap-1 mb-1">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-medium">
                      {format(parseISO(event.startTime), "a")}
                    </p>
                    <p className="text-lg font-bold leading-tight text-foreground">
                      {format(parseISO(event.startTime), "HH:mm")}
                    </p>
                  </div>
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary">
                    <Video className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                </div>
                <p className="text-xs text-foreground font-medium line-clamp-2 leading-snug">
                  {event.description || event.title}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
