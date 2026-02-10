import type {
  DashboardSummary,
  PaginatedResponse,
  Project,
  Task,
  CalendarEvent,
  Tag,
  Note,
  TimeEntry,
  ActivityLog,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function fetchApi<T>(
  endpoint: string,
  params?: Record<string, string | number | boolean | undefined>
): Promise<T> {
  const url = new URL(`${API_BASE}${endpoint}`, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    });
  }
  const res = await fetch(url.toString());
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(res.status, body.error || res.statusText);
  }
  return res.json();
}

export const api = {
  getDashboard: (upcomingDays?: number, recentActivityCount?: number) =>
    fetchApi<DashboardSummary>("/api/dashboard", {
      upcomingDays,
      recentActivityCount,
    }),

  getProjects: (params?: {
    status?: string;
    limit?: number;
    offset?: number;
  }) => fetchApi<PaginatedResponse<Project>>("/api/projects", params),

  getTasks: (params?: {
    status?: string;
    projectId?: string;
    dueDateFrom?: string;
    dueDateTo?: string;
    limit?: number;
    offset?: number;
  }) => fetchApi<PaginatedResponse<Task>>("/api/tasks", params),

  getEvents: (params?: {
    from?: string;
    to?: string;
    limit?: number;
    offset?: number;
  }) => fetchApi<PaginatedResponse<CalendarEvent>>("/api/events", params),

  getTags: () => fetchApi<PaginatedResponse<Tag>>("/api/tags"),

  getNotes: (params?: { limit?: number; offset?: number }) =>
    fetchApi<PaginatedResponse<Note>>("/api/notes", params),

  getTimeEntries: (params?: {
    taskId?: string;
    from?: string;
    to?: string;
    limit?: number;
    offset?: number;
  }) => fetchApi<PaginatedResponse<TimeEntry>>("/api/time-entries", params),

  getActivity: (params?: {
    entityType?: string;
    limit?: number;
    offset?: number;
  }) => fetchApi<PaginatedResponse<ActivityLog>>("/api/activity", params),

  search: (
    query: string,
    params?: { entityTypes?: string; limit?: number; offset?: number }
  ) =>
    fetchApi<
      PaginatedResponse<{
        entity_type: string;
        id: string;
        title: string;
        snippet: string;
        matched_field: string;
      }>
    >("/api/search", { query, ...params }),
};
