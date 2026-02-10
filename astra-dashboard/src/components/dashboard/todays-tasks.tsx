"use client";

import { Play } from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTasks } from "@/hooks/use-tasks";
import { cn } from "@/lib/utils";

export function TodaysTasks() {
  const today = format(new Date(), "yyyy-MM-dd");
  const { data, isLoading } = useTasks({ dueDateFrom: today, dueDateTo: today, limit: 50 });

  const tasks = data?.data ?? [];
  const now = new Date();

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          Today&apos;s tasks{" "}
          <span className="ml-1 text-muted-foreground font-normal text-sm">
            {tasks.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-2 overflow-auto">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))
        ) : tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No tasks due today</p>
        ) : (
          tasks.map((task) => {
            const isOverdue =
              task.dueDate != null &&
              new Date(task.dueDate) < now &&
              task.status !== "DONE" &&
              task.status !== "CANCELLED";

            return (
              <div
                key={task.id}
                className={cn(
                  "flex items-center gap-3 rounded-lg p-2 transition-colors",
                  isOverdue ? "border-l-2 border-l-red-500 pl-1.5" : ""
                )}
              >
                <div className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2",
                  task.status === "IN_PROGRESS"
                    ? "border-primary bg-primary/10"
                    : "border-border bg-secondary"
                )}>
                  {task.status === "IN_PROGRESS"
                    ? <div className="h-3 w-3 rounded-sm bg-primary" />
                    : <Play className="h-3 w-3 text-muted-foreground" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    "text-sm font-medium truncate",
                    task.status === "IN_PROGRESS" ? "text-primary" : "text-foreground",
                    isOverdue && "text-red-400"
                  )}>
                    {task.title}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {task.project?.title || "No project"}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
