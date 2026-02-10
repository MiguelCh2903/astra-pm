"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/hooks/use-dashboard";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function ActivityChart() {
  const { data, isLoading } = useDashboard();

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[160px] w-full" />
        </CardContent>
      </Card>
    );
  }

  const statusCounts = data?.tasks_by_status ?? {};
  const totalTasks = Object.values(statusCounts).reduce((s, c) => s + c, 0);
  const doneTasks = statusCounts["DONE"] ?? 0;
  const percentage = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const weeklyActivity = data?.weekly_activity ?? [0, 0, 0, 0, 0, 0, 0];
  // 0=Mon ... 6=Sun, matching JS getDay() adjusted: (getDay()+6)%7
  const todayIndex = (new Date().getDay() + 6) % 7;

  const barData = DAYS.map((day, i) => ({
    day,
    value: weeklyActivity[i] ?? 0,
    isToday: i === todayIndex,
  }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Large percentage */}
        <div>
          <span className="text-4xl font-black text-foreground">{percentage}%</span>
        </div>

        {/* Bar chart */}
        <div className="h-[80px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} barSize={16}>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(233 15% 55%)", fontSize: 10 }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {barData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.isToday
                        ? "hsl(217 91% 60%)"
                        : entry.value === 0
                        ? "hsl(233 22% 16%)"
                        : "hsl(233 22% 25%)"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
