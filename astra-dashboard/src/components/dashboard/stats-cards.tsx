"use client";

import { FolderKanban, AlertTriangle, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/hooks/use-dashboard";

export function StatsCards() {
  const { data, isLoading } = useDashboard();

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const timeMinutes = data?.total_time_logged_today_minutes ?? 0;
  const hours = Math.floor(timeMinutes / 60);
  const minutes = timeMinutes % 60;
  const timeDisplay =
    hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

  const stats = [
    {
      label: "Active Projects",
      value: data?.active_projects ?? 0,
      icon: FolderKanban,
      color: "text-primary",
    },
    {
      label: "Overdue Tasks",
      value: data?.overdue_tasks ?? 0,
      icon: AlertTriangle,
      color: "text-red-400",
    },
    {
      label: "Time Logged Today",
      value: timeDisplay,
      icon: Clock,
      color: "text-chart-2",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="flex items-center gap-4 p-4">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-lg bg-secondary ${stat.color}`}
            >
              <stat.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
