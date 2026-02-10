"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTimeEntries } from "@/hooks/use-time-entries";
import { useDashboard } from "@/hooks/use-dashboard";

function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:00`;
}

function formatElapsed(startTime: string): string {
  const start = new Date(startTime).getTime();
  const now = Date.now();
  const diffSec = Math.max(0, Math.floor((now - start) / 1000));
  const hours = Math.floor(diffSec / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function ActiveTimer() {
  const { data: timeData, isLoading: timeLoading } = useTimeEntries({ limit: 50 });
  const { data: dashboardData, isLoading: dashLoading } = useDashboard();
  const [elapsed, setElapsed] = useState("00:00:00");

  const running = timeData?.data.find((entry) => !entry.endTime);
  const isLoading = timeLoading || dashLoading;

  useEffect(() => {
    if (!running) return;
    setElapsed(formatElapsed(running.startTime));
    const interval = setInterval(() => {
      setElapsed(formatElapsed(running.startTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-5">
          <Skeleton className="h-48 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!running) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-4 p-5 h-full min-h-[200px]">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary">
            <Play className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">No active timer</p>
        </CardContent>
      </Card>
    );
  }

  const todayMinutes = dashboardData?.total_time_logged_today_minutes ?? 0;

  return (
    <Card className="overflow-hidden">
      <CardContent className="flex flex-col items-center gap-4 p-5">
        <div className="w-full">
          <p className="font-semibold text-foreground truncate">
            {running.task?.title || running.description || "Tracking time"}
          </p>
          <p className="text-xs text-primary truncate">
            {running.task?.title ? running.description || "" : ""}
          </p>
        </div>

        {/* Big orange circle — read-only indicator */}
        <div className="relative flex h-24 w-24 items-center justify-center">
          {/* Outer ring */}
          <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
          {/* Inner orange circle */}
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary shadow-xl shadow-primary/40">
            <Pause className="h-8 w-8 text-white" />
          </div>
        </div>

        {/* Time display */}
        <div className="flex w-full justify-between text-center">
          <div>
            <p className="text-xs text-muted-foreground">Today</p>
            <p className="font-mono text-lg font-bold text-foreground">{formatMinutes(todayMinutes)}</p>
          </div>
          <div className="w-px bg-border" />
          <div>
            <p className="text-xs text-muted-foreground">Elapsed</p>
            <p className="font-mono text-lg font-bold text-foreground">{elapsed}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
