export type ProjectStatus = "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED";
export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "BLOCKED" | "DONE" | "CANCELLED";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface Project {
  id: string;
  title: string;
  description: string | null;
  status: ProjectStatus;
  priority: Priority;
  startDate: string | null;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  tags?: Tag[];
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null;
  startDate: string | null;
  completedAt: string | null;
  estimatedMinutes: number | null;
  sortOrder: number;
  projectId: string | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  tags?: Tag[];
  project?: { id: string; title: string } | null;
  subtasks?: Task[];
  timeEntries?: TimeEntry[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  startTime: string;
  endTime: string | null;
  allDay: boolean;
  recurrenceRule: string | null;
  projectId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string | null;
}

export interface Note {
  id: string;
  content: string;
  taskId: string | null;
  projectId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TimeEntry {
  id: string;
  description: string | null;
  startTime: string;
  endTime: string | null;
  durationMinutes: number | null;
  taskId: string;
  createdAt: string;
  updatedAt: string;
  task?: { id: string; title: string };
}

export interface ActivityLog {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  details: Record<string, unknown> | null;
  timestamp: string;
}

export interface DashboardSummary {
  tasks_by_status: Record<string, number>;
  tasks_by_priority: Record<string, number>;
  overdue_tasks: number;
  upcoming_events: Array<{ id: string; title: string; startTime: string; endTime: string | null }>;
  recent_activity: Array<{ id: string; entityType: string; action: string; timestamp: string; details: Record<string, unknown> | null }>;
  active_projects: number;
  total_time_logged_today_minutes: number;
  weekly_activity: number[];
  time_by_project: Record<string, number>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  count: number;
  offset: number;
  has_more: boolean;
  next_offset: number | null;
}
