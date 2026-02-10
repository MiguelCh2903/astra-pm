import type {
  Project,
  Task,
  CalendarEvent,
  Tag,
  Note,
  TimeEntry,
  ActivityLog,
} from "@prisma/client";

export type {
  Project,
  Task,
  CalendarEvent,
  Tag,
  Note,
  TimeEntry,
  ActivityLog,
};

export interface TaskWithRelations extends Task {
  tags: Tag[];
  subtasks?: Task[];
  parent?: Task | null;
  timeEntries?: TimeEntry[];
  notes?: Note[];
}

export interface ProjectWithRelations extends Project {
  tags: Tag[];
  tasks?: Task[];
}

export interface DashboardSummary {
  tasks_by_status: Record<string, number>;
  tasks_by_priority: Record<string, number>;
  overdue_tasks: number;
  upcoming_events: Array<{
    id: string;
    title: string;
    startTime: string;
    endTime: string | null;
  }>;
  recent_activity: Array<{
    id: string;
    entityType: string;
    action: string;
    timestamp: string;
    details: Record<string, unknown> | null;
  }>;
  active_projects: number;
  total_time_logged_today_minutes: number;
  weekly_activity: number[];
  time_by_project: Record<string, number>;
}

export interface SearchResult {
  entity_type: string;
  id: string;
  title: string;
  snippet: string;
  matched_field: string;
}
