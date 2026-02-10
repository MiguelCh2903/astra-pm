"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/hooks/use-dashboard";
import { useProjects } from "@/hooks/use-projects";

const COLORS = [
  "hsl(217 91% 60%)",  // blue
  "hsl(160 60% 45%)",  // green
  "hsl(22 100% 55%)",  // orange
  "hsl(270 70% 65%)",  // purple
  "hsl(233 22% 35%)",  // gray
];

export function ProjectsDonut() {
  const { data: dashboardData, isLoading: dashLoading } = useDashboard();
  const { data: projectsData, isLoading: projectsLoading } = useProjects();

  const isLoading = dashLoading || projectsLoading;

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Projects worked</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[200px] w-full" />
        </CardContent>
      </Card>
    );
  }

  const projects = projectsData?.data ?? [];
  const totalProjects = projects.length;

  const timeByProject = dashboardData?.time_by_project ?? {};
  const totalMinutes = Object.values(timeByProject).reduce((s, v) => s + v, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  const projectMap = new Map(projects.map((p) => [p.id, p.title]));

  const chartData = Object.entries(timeByProject)
    .filter(([key]) => key !== "__standalone__")
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4)
    .map(([id, minutes]) => ({
      name: projectMap.get(id) ?? id,
      value: minutes,
      percentage: totalMinutes > 0 ? Math.round((minutes / totalMinutes) * 100) : 0,
    }));

  const standaloneMinutes = timeByProject["__standalone__"] ?? 0;
  if (standaloneMinutes > 0 && chartData.length < 5) {
    chartData.push({
      name: "Standalone",
      value: standaloneMinutes,
      percentage: totalMinutes > 0 ? Math.round((standaloneMinutes / totalMinutes) * 100) : 0,
    });
  }

  if (chartData.length === 0) {
    chartData.push({ name: "No data", value: 1, percentage: 100 });
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-semibold">Projects worked</CardTitle>
        <span className="text-xs text-muted-foreground font-medium">{totalHours}h logged</span>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          {/* Donut chart */}
          <div className="relative h-[120px] w-[120px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={36}
                  outerRadius={56}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-foreground">{totalProjects}</span>
              <span className="text-[9px] text-muted-foreground">projects</span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-col gap-1.5">
            {chartData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-[11px] text-muted-foreground truncate max-w-[80px]">
                  {item.name}
                </span>
                <span className="text-[11px] font-medium text-foreground ml-auto">
                  {item.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
