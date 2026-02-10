"use client";

import { Tags } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { useTags } from "@/hooks/use-tags";
import { useTasks } from "@/hooks/use-tasks";
import { useProjects } from "@/hooks/use-projects";

export default function TagsPage() {
  const { data: tagsData, isLoading: tagsLoading } = useTags();
  const { data: tasksData } = useTasks({ limit: 200 });
  const { data: projectsData } = useProjects({ limit: 100 });

  const tags = tagsData?.data ?? [];
  const tasks = tasksData?.data ?? [];
  const projects = projectsData?.data ?? [];

  // Count usages per tag
  const taskCountByTag = new Map<string, number>();
  const projectCountByTag = new Map<string, number>();
  for (const task of tasks) {
    for (const tag of task.tags ?? []) {
      taskCountByTag.set(tag.id, (taskCountByTag.get(tag.id) ?? 0) + 1);
    }
  }
  for (const project of projects) {
    for (const tag of project.tags ?? []) {
      projectCountByTag.set(tag.id, (projectCountByTag.get(tag.id) ?? 0) + 1);
    }
  }

  return (
    <DashboardShell>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">{tags.length} tags</p>

        {tagsLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : tags.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
            <Tags className="h-12 w-12 opacity-30" />
            <p className="text-sm">No tags yet. Create tags via MCP.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {tags.map((tag) => {
              const taskCount = taskCountByTag.get(tag.id) ?? 0;
              const projectCount = projectCountByTag.get(tag.id) ?? 0;
              return (
                <div
                  key={tag.id}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: tag.color ?? "hsl(233 22% 35%)" }}
                    />
                    <span className="font-medium text-foreground text-sm">{tag.name}</span>
                  </div>
                  <div className="text-xs text-muted-foreground space-y-0.5">
                    <p>{taskCount} task{taskCount !== 1 ? "s" : ""}</p>
                    <p>{projectCount} project{projectCount !== 1 ? "s" : ""}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
