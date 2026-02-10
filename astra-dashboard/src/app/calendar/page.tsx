"use client";

import { format, parseISO, isToday, isTomorrow, isThisWeek } from "date-fns";
import { Calendar, MapPin, Clock } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useEvents } from "@/hooks/use-events";

function getDateLabel(dateStr: string): string {
  const date = parseISO(dateStr);
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  if (isThisWeek(date, { weekStartsOn: 1 })) return format(date, "EEEE");
  return format(date, "MMM d, yyyy");
}

export default function CalendarPage() {
  const now = new Date();
  const from = now.toISOString();
  const to = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data, isLoading } = useEvents({ from, to, limit: 50 });

  const events = data?.data ?? [];

  // Group events by day
  const grouped = events.reduce<Record<string, typeof events>>((acc, event) => {
    const key = event.startTime.slice(0, 10);
    if (!acc[key]) acc[key] = [];
    acc[key].push(event);
    return acc;
  }, {});

  const days = Object.keys(grouped).sort();

  return (
    <DashboardShell>
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground">{events.length} upcoming events</p>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
            <Calendar className="h-12 w-12 opacity-30" />
            <p className="text-sm">No upcoming events.</p>
          </div>
        ) : (
          days.map((day) => (
            <div key={day}>
              <div className="mb-2 flex items-center gap-3">
                <h3 className="text-sm font-semibold text-foreground">
                  {getDateLabel(grouped[day][0].startTime)}
                </h3>
                <span className="text-xs text-muted-foreground">{format(parseISO(day), "MMMM d")}</span>
              </div>
              <div className="space-y-2">
                {grouped[day].map((event) => (
                  <Card key={event.id}>
                    <CardContent className="flex items-start gap-4 p-4">
                      <div className="flex flex-col items-center gap-0.5 text-center min-w-[48px]">
                        <span className="text-[10px] font-medium text-muted-foreground uppercase">
                          {format(parseISO(event.startTime), "a")}
                        </span>
                        <span className="text-lg font-bold text-foreground leading-none">
                          {format(parseISO(event.startTime), "HH:mm")}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground">{event.title}</p>
                        {event.description && (
                          <p className="mt-0.5 text-sm text-muted-foreground line-clamp-2">
                            {event.description}
                          </p>
                        )}
                        <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
                          {event.endTime && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              until {format(parseISO(event.endTime), "HH:mm")}
                            </span>
                          )}
                          {event.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {event.location}
                            </span>
                          )}
                        </div>
                      </div>
                      {isToday(parseISO(event.startTime)) && (
                        <Badge variant="outline" className="text-primary border-primary/30 shrink-0">
                          Today
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardShell>
  );
}
