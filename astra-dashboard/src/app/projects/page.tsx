"use client";

import { format } from "date-fns";
import { FolderKanban } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useProjects } from "@/hooks/use-projects";
import { cn } from "@/lib/utils";
import type { ProjectStatus, Priority } from "@/lib/types";

const statusConfig: Record<ProjectStatus, { label: string; class: string }> = {
  ACTIVE: { label: "Active", class: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  PAUSED: { label: "Paused", class: "bg-orange-500/10 text-orange-400 border-orange-500/20" },
  COMPLETED: { label: "Completed", class: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  ARCHIVED: { label: "Archived", class: "bg-muted text-muted-foreground border-border" },
};

const priorityConfig: Record<Priority, { label: string; color: string }> = {
  LOW: { label: "Low", color: "bg-emerald-500" },
  MEDIUM: { label: "Medium", color: "bg-orange-400" },
  HIGH: { label: "High", color: "bg-red-500" },
  CRITICAL: { label: "Critical", color: "bg-rose-600" },
};

export default function ProjectsPage() {
  const { data, isLoading } = useProjects({ limit: 50 });
  const projects = data?.data ?? [];

  return (
    <DashboardShell>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">{projects.length} projects</p>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full rounded-xl" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
            <FolderKanban className="h-12 w-12 opacity-30" />
            <p className="text-sm">No projects yet. Create projects via MCP.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const status = statusConfig[project.status];
              const priority = priorityConfig[project.priority];
              return (
                <Card key={project.id} className="flex flex-col">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base leading-snug">{project.title}</CardTitle>
                      <Badge variant="outline" className={cn("shrink-0 text-[10px]", status.class)}>
                        {status.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-3">
                    {project.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {project.description}
                      </p>
                    )}
                    <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <div className={cn("h-2 w-2 rounded-full", priority.color)} />
                        <span>{priority.label}</span>
                      </div>
                      {project.dueDate && (
                        <span>{format(new Date(project.dueDate), "MMM d, yyyy")}</span>
                      )}
                    </div>
                    {project.tags && project.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {project.tags.map((tag) => (
                          <span
                            key={tag.id}
                            className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor: tag.color ? `${tag.color}20` : undefined,
                              color: tag.color ?? undefined,
                            }}
                          >
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
