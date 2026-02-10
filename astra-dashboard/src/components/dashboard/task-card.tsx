import type { Task } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Clock } from "lucide-react";

const priorityConfig = {
  LOW: { color: "bg-emerald-500", label: "Low", text: "text-emerald-400" },
  MEDIUM: { color: "bg-orange-400", label: "Medium", text: "text-orange-400" },
  HIGH: { color: "bg-red-500", label: "High", text: "text-red-400" },
  CRITICAL: { color: "bg-rose-600", label: "Critical", text: "text-rose-400" },
};

const statusConfig = {
  TODO: { label: "Todo", text: "text-muted-foreground" },
  IN_PROGRESS: { label: "In Progress", text: "text-blue-400" },
  IN_REVIEW: { label: "In Review", text: "text-purple-400" },
  BLOCKED: { label: "Blocked", text: "text-red-400" },
  DONE: { label: "Done", text: "text-emerald-400" },
  CANCELLED: { label: "Cancelled", text: "text-muted-foreground" },
};

interface TaskCardProps {
  task: Task;
  compact?: boolean;
}

export function TaskCard({ task, compact = false }: TaskCardProps) {
  const priority = priorityConfig[task.priority] ?? priorityConfig.MEDIUM;
  const isOverdue =
    task.dueDate != null &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "DONE" &&
    task.status !== "CANCELLED";

  return (
    <div className={cn(
      "rounded-xl bg-card border border-border/50 hover:border-border transition-colors",
      compact ? "p-2.5" : "p-3",
      isOverdue && "border-l-2 border-l-red-500"
    )}>
      {/* Status + Priority row */}
      <div className="flex items-center gap-1.5 mb-1.5">
        <div className={cn("h-2 w-2 rounded-full", priority.color)} />
        <span className={cn("text-[10px] font-medium", priority.text)}>
          {priority.label}
        </span>
      </div>

      {/* Task title */}
      <p className={cn(
        "font-semibold text-foreground leading-snug line-clamp-2",
        compact ? "text-xs" : "text-sm"
      )}>
        {task.title}
      </p>

      {/* Description */}
      {!compact && task.description && (
        <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2 leading-snug">
          {task.description}
        </p>
      )}

      {/* Footer */}
      {!compact && task.estimatedMinutes && (
        <div className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>{Math.floor(task.estimatedMinutes / 60)}h {task.estimatedMinutes % 60}m</span>
        </div>
      )}
    </div>
  );
}
