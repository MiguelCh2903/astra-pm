"use client";

import {
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameDay,
  parseISO,
  isToday,
} from "date-fns";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskCard } from "./task-card";
import { useTasks } from "@/hooks/use-tasks";
import type { Task } from "@/lib/types";
import { cn } from "@/lib/utils";

export function WeeklyCalendar() {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd }).slice(0, 5);

  const { data, isLoading } = useTasks({
    dueDateFrom: format(weekStart, "yyyy-MM-dd"),
    dueDateTo: format(weekEnd, "yyyy-MM-dd"),
    limit: 100,
  });

  const tasksByDay = new Map<string, Task[]>();
  for (const day of days) {
    tasksByDay.set(format(day, "yyyy-MM-dd"), []);
  }

  if (data?.data) {
    for (const task of data.data) {
      if (task.dueDate) {
        const taskDate = parseISO(task.dueDate);
        for (const day of days) {
          if (isSameDay(taskDate, day)) {
            const key = format(day, "yyyy-MM-dd");
            tasksByDay.get(key)?.push(task);
            break;
          }
        }
      }
    }
  }

  return (
    <div>
      {/* Section header */}
      <div className="mb-4">
        <h2 className="text-xl font-bold text-foreground">This Week</h2>
      </div>

      {/* Calendar grid */}
      {isLoading ? (
        <div className="grid grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-3">
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const dayTasks = tasksByDay.get(key) || [];
            const today = isToday(day);

            return (
              <div
                key={key}
                className={cn(
                  "flex flex-col rounded-xl border overflow-hidden",
                  today ? "border-primary/30 bg-primary/5" : "border-border bg-card/50"
                )}
              >
                {/* Day header */}
                <div className={cn(
                  "flex items-center justify-between px-3 py-2.5 border-b",
                  today ? "border-primary/20" : "border-border"
                )}>
                  <span className={cn(
                    "text-xs font-semibold uppercase tracking-wide",
                    today ? "text-primary" : "text-muted-foreground"
                  )}>
                    {format(day, "EEE")}
                  </span>
                  <span className={cn(
                    "text-sm font-bold",
                    today ? "text-primary" : "text-foreground"
                  )}>
                    {format(day, "d")}
                  </span>
                </div>

                {/* Tasks */}
                <ScrollArea className="flex-1 max-h-[320px]">
                  <div className="space-y-2 p-2">
                    {dayTasks.length === 0 ? (
                      <div className="flex items-center justify-center py-6 opacity-30">
                        <div className="h-px w-full border-t border-dashed border-muted-foreground" />
                      </div>
                    ) : (
                      dayTasks.map((task) => (
                        <TaskCard key={task.id} task={task} compact />
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
