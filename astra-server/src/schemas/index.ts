import { z } from "zod";

// ─── Reusable fragments ─────────────────────────────────

const PaginationFields = {
  limit: z
    .number()
    .int()
    .min(1)
    .max(100)
    .default(20)
    .describe("Maximum number of results to return (1-100, default 20)"),
  offset: z
    .number()
    .int()
    .min(0)
    .default(0)
    .describe("Number of results to skip for pagination (default 0)"),
};

const ProjectStatusEnum = z.enum(["ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"]);
const TaskStatusEnum = z.enum([
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "BLOCKED",
  "DONE",
  "CANCELLED",
]);
const PriorityEnum = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);

// ─── Project schemas ────────────────────────────────────

export const CreateProjectSchema = z
  .object({
    title: z.string().min(1).max(200).describe("Project title"),
    description: z
      .string()
      .max(2000)
      .optional()
      .describe("Project description"),
    status: ProjectStatusEnum.default("ACTIVE").describe("Project status"),
    priority: PriorityEnum.default("MEDIUM").describe("Priority level"),
    startDate: z
      .string()
      .datetime()
      .optional()
      .describe("Start date (ISO 8601)"),
    dueDate: z
      .string()
      .datetime()
      .optional()
      .describe("Due date (ISO 8601)"),
    tagIds: z
      .array(z.string())
      .optional()
      .describe("Array of tag IDs to associate"),
  })
  .strict();

export const ListProjectsSchema = z
  .object({
    status: ProjectStatusEnum.optional().describe("Filter by project status"),
    priority: PriorityEnum.optional().describe("Filter by priority"),
    search: z
      .string()
      .max(200)
      .optional()
      .describe("Search in project title"),
    tagIds: z
      .array(z.string())
      .optional()
      .describe("Filter by tag IDs (projects with ANY of these tags)"),
    ...PaginationFields,
  })
  .strict();

export const GetProjectSchema = z
  .object({
    id: z.string().min(1).describe("Project ID"),
  })
  .strict();

export const UpdateProjectSchema = z
  .object({
    id: z.string().min(1).describe("Project ID to update"),
    title: z.string().min(1).max(200).optional().describe("New title"),
    description: z
      .string()
      .max(2000)
      .optional()
      .nullable()
      .describe("New description (null to clear)"),
    status: ProjectStatusEnum.optional().describe("New status"),
    priority: PriorityEnum.optional().describe("New priority"),
    startDate: z
      .string()
      .datetime()
      .optional()
      .nullable()
      .describe("New start date (null to clear)"),
    dueDate: z
      .string()
      .datetime()
      .optional()
      .nullable()
      .describe("New due date (null to clear)"),
    tagIds: z
      .array(z.string())
      .optional()
      .describe("Replace all tags with these tag IDs"),
  })
  .strict();

export const DeleteProjectSchema = z
  .object({
    id: z.string().min(1).describe("Project ID to delete"),
  })
  .strict();

export const GetProjectSummarySchema = z
  .object({
    id: z.string().min(1).describe("Project ID"),
  })
  .strict();

// ─── Task schemas ───────────────────────────────────────

export const CreateTaskSchema = z
  .object({
    title: z.string().min(1).max(200).describe("Task title"),
    description: z
      .string()
      .max(5000)
      .optional()
      .describe("Task description"),
    status: TaskStatusEnum.default("TODO").describe("Task status"),
    priority: PriorityEnum.default("MEDIUM").describe("Priority level"),
    dueDate: z
      .string()
      .datetime()
      .optional()
      .describe("Due date (ISO 8601)"),
    startDate: z
      .string()
      .datetime()
      .optional()
      .describe("Start date (ISO 8601)"),
    estimatedMinutes: z
      .number()
      .int()
      .min(1)
      .optional()
      .describe("Estimated time in minutes"),
    sortOrder: z
      .number()
      .int()
      .default(0)
      .describe("Sort order within its context (lower = first)"),
    projectId: z
      .string()
      .optional()
      .describe("Project ID to associate with (omit for standalone task)"),
    parentId: z
      .string()
      .optional()
      .describe("Parent task ID for subtask hierarchy"),
    tagIds: z
      .array(z.string())
      .optional()
      .describe("Array of tag IDs to associate"),
  })
  .strict();

export const ListTasksSchema = z
  .object({
    projectId: z.string().optional().describe("Filter by project ID"),
    parentId: z
      .string()
      .optional()
      .nullable()
      .describe(
        "Filter by parent task ID (null for top-level tasks only)"
      ),
    status: z
      .union([TaskStatusEnum, z.array(TaskStatusEnum)])
      .optional()
      .describe("Filter by status (single value or array of statuses)"),
    priority: PriorityEnum.optional().describe("Filter by priority"),
    tagIds: z
      .array(z.string())
      .optional()
      .describe("Filter by tag IDs (tasks with ANY of these tags)"),
    dueDateFrom: z
      .string()
      .datetime()
      .optional()
      .describe("Filter tasks due on or after this date (ISO 8601)"),
    dueDateTo: z
      .string()
      .datetime()
      .optional()
      .describe("Filter tasks due on or before this date (ISO 8601)"),
    search: z
      .string()
      .max(200)
      .optional()
      .describe("Search in task title and description"),
    standalone: z
      .boolean()
      .optional()
      .describe("If true, only return tasks with no project"),
    ...PaginationFields,
  })
  .strict();

export const GetTaskSchema = z
  .object({
    id: z.string().min(1).describe("Task ID"),
  })
  .strict();

export const UpdateTaskSchema = z
  .object({
    id: z.string().min(1).describe("Task ID to update"),
    title: z.string().min(1).max(200).optional().describe("New title"),
    description: z
      .string()
      .max(5000)
      .optional()
      .nullable()
      .describe("New description (null to clear)"),
    status: TaskStatusEnum.optional().describe("New status"),
    priority: PriorityEnum.optional().describe("New priority"),
    dueDate: z
      .string()
      .datetime()
      .optional()
      .nullable()
      .describe("New due date (null to clear)"),
    startDate: z
      .string()
      .datetime()
      .optional()
      .nullable()
      .describe("New start date (null to clear)"),
    estimatedMinutes: z
      .number()
      .int()
      .min(1)
      .optional()
      .nullable()
      .describe("New estimate (null to clear)"),
    sortOrder: z.number().int().optional().describe("New sort order"),
    tagIds: z
      .array(z.string())
      .optional()
      .describe("Replace all tags with these tag IDs"),
  })
  .strict();

export const DeleteTaskSchema = z
  .object({
    id: z.string().min(1).describe("Task ID to delete"),
  })
  .strict();

export const MoveTaskSchema = z
  .object({
    id: z.string().min(1).describe("Task ID to move"),
    projectId: z
      .string()
      .optional()
      .nullable()
      .describe("New project ID (null to make standalone)"),
    parentId: z
      .string()
      .optional()
      .nullable()
      .describe("New parent task ID (null to make top-level)"),
  })
  .strict();

export const SearchTasksSchema = z
  .object({
    query: z
      .string()
      .min(1)
      .max(200)
      .describe("Search query for title and description"),
    ...PaginationFields,
  })
  .strict();

// ─── Calendar Event schemas ─────────────────────────────

export const CreateEventSchema = z
  .object({
    title: z.string().min(1).max(200).describe("Event title"),
    description: z
      .string()
      .max(2000)
      .optional()
      .describe("Event description"),
    location: z
      .string()
      .max(500)
      .optional()
      .describe("Event location"),
    startTime: z.string().datetime().describe("Start time (ISO 8601)"),
    endTime: z
      .string()
      .datetime()
      .optional()
      .describe("End time (ISO 8601)"),
    allDay: z
      .boolean()
      .default(false)
      .describe("Whether this is an all-day event"),
    recurrenceRule: z
      .string()
      .max(500)
      .optional()
      .describe("RFC 5545 RRULE string for recurring events"),
    projectId: z.string().optional().describe("Associated project ID"),
  })
  .strict();

export const ListEventsSchema = z
  .object({
    from: z
      .string()
      .datetime()
      .optional()
      .describe("Show events starting on or after this date (ISO 8601)"),
    to: z
      .string()
      .datetime()
      .optional()
      .describe("Show events starting on or before this date (ISO 8601)"),
    projectId: z.string().optional().describe("Filter by project ID"),
    allDay: z.boolean().optional().describe("Filter by all-day flag"),
    ...PaginationFields,
  })
  .strict();

export const GetEventSchema = z
  .object({
    id: z.string().min(1).describe("Event ID"),
  })
  .strict();

export const UpdateEventSchema = z
  .object({
    id: z.string().min(1).describe("Event ID to update"),
    title: z.string().min(1).max(200).optional().describe("New title"),
    description: z
      .string()
      .max(2000)
      .optional()
      .nullable()
      .describe("New description (null to clear)"),
    location: z
      .string()
      .max(500)
      .optional()
      .nullable()
      .describe("New location (null to clear)"),
    startTime: z
      .string()
      .datetime()
      .optional()
      .describe("New start time (ISO 8601)"),
    endTime: z
      .string()
      .datetime()
      .optional()
      .nullable()
      .describe("New end time (null to clear)"),
    allDay: z.boolean().optional().describe("New all-day flag"),
    recurrenceRule: z
      .string()
      .max(500)
      .optional()
      .nullable()
      .describe("New RRULE (null to clear)"),
    projectId: z
      .string()
      .optional()
      .nullable()
      .describe("New project ID (null to disassociate)"),
  })
  .strict();

export const DeleteEventSchema = z
  .object({
    id: z.string().min(1).describe("Event ID to delete"),
  })
  .strict();

// ─── Tag schemas ────────────────────────────────────────

export const CreateTagSchema = z
  .object({
    name: z
      .string()
      .min(1)
      .max(50)
      .describe("Tag name (must be unique)"),
    color: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/)
      .optional()
      .describe("Hex color code (e.g. '#FF5733')"),
  })
  .strict();

export const ListTagsSchema = z
  .object({
    search: z
      .string()
      .max(100)
      .optional()
      .describe("Filter tags by name (partial match)"),
    includeCounts: z
      .boolean()
      .default(false)
      .describe("Include counts of associated tasks and projects"),
    ...PaginationFields,
  })
  .strict();

export const UpdateTagSchema = z
  .object({
    id: z.string().min(1).describe("Tag ID to update"),
    name: z.string().min(1).max(50).optional().describe("New tag name"),
    color: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/)
      .optional()
      .nullable()
      .describe("New color (null to clear)"),
  })
  .strict();

export const DeleteTagSchema = z
  .object({
    id: z.string().min(1).describe("Tag ID to delete"),
  })
  .strict();

// ─── Note schemas ───────────────────────────────────────

export const CreateNoteSchema = z
  .object({
    content: z
      .string()
      .min(1)
      .max(10000)
      .describe("Note content (plain text or markdown)"),
    taskId: z.string().optional().describe("Associated task ID"),
    projectId: z.string().optional().describe("Associated project ID"),
  })
  .strict();

export const ListNotesSchema = z
  .object({
    taskId: z.string().optional().describe("Filter by task ID"),
    projectId: z.string().optional().describe("Filter by project ID"),
    search: z
      .string()
      .max(200)
      .optional()
      .describe("Search in note content"),
    ...PaginationFields,
  })
  .strict();

export const GetNoteSchema = z
  .object({
    id: z.string().min(1).describe("Note ID"),
  })
  .strict();

export const UpdateNoteSchema = z
  .object({
    id: z.string().min(1).describe("Note ID to update"),
    content: z
      .string()
      .min(1)
      .max(10000)
      .optional()
      .describe("New content"),
    taskId: z
      .string()
      .optional()
      .nullable()
      .describe("New task association (null to disassociate)"),
    projectId: z
      .string()
      .optional()
      .nullable()
      .describe("New project association (null to disassociate)"),
  })
  .strict();

export const DeleteNoteSchema = z
  .object({
    id: z.string().min(1).describe("Note ID to delete"),
  })
  .strict();

// ─── Time Entry schemas ─────────────────────────────────

export const LogTimeSchema = z
  .object({
    taskId: z
      .string()
      .min(1)
      .describe("Task ID to log time against"),
    description: z
      .string()
      .max(500)
      .optional()
      .describe("What was worked on"),
    startTime: z
      .string()
      .datetime()
      .describe("When work started (ISO 8601)"),
    endTime: z
      .string()
      .datetime()
      .optional()
      .describe(
        "When work ended (ISO 8601). If omitted, provide durationMinutes."
      ),
    durationMinutes: z
      .number()
      .int()
      .min(1)
      .optional()
      .describe(
        "Duration in minutes. Auto-calculated from startTime/endTime if both provided."
      ),
  })
  .strict();

export const ListTimeEntriesSchema = z
  .object({
    taskId: z.string().optional().describe("Filter by task ID"),
    from: z
      .string()
      .datetime()
      .optional()
      .describe("Entries starting on or after this date (ISO 8601)"),
    to: z
      .string()
      .datetime()
      .optional()
      .describe("Entries starting on or before this date (ISO 8601)"),
    ...PaginationFields,
  })
  .strict();

export const UpdateTimeEntrySchema = z
  .object({
    id: z.string().min(1).describe("Time entry ID to update"),
    description: z
      .string()
      .max(500)
      .optional()
      .nullable()
      .describe("New description (null to clear)"),
    startTime: z
      .string()
      .datetime()
      .optional()
      .describe("New start time"),
    endTime: z
      .string()
      .datetime()
      .optional()
      .nullable()
      .describe("New end time (null to clear)"),
    durationMinutes: z
      .number()
      .int()
      .min(1)
      .optional()
      .describe("New duration in minutes"),
  })
  .strict();

export const DeleteTimeEntrySchema = z
  .object({
    id: z.string().min(1).describe("Time entry ID to delete"),
  })
  .strict();

// ─── Dashboard / Activity schemas ───────────────────────

export const GetDashboardSchema = z
  .object({
    upcomingDays: z
      .number()
      .int()
      .min(1)
      .max(30)
      .default(7)
      .describe(
        "Number of days ahead to show upcoming events (default 7)"
      ),
    recentActivityCount: z
      .number()
      .int()
      .min(1)
      .max(50)
      .default(10)
      .describe(
        "Number of recent activity entries to include (default 10)"
      ),
  })
  .strict();

export const GetActivityLogSchema = z
  .object({
    entityType: z
      .string()
      .optional()
      .describe("Filter by entity type (PROJECT, TASK, etc.)"),
    entityId: z
      .string()
      .optional()
      .describe("Filter by specific entity ID"),
    ...PaginationFields,
  })
  .strict();

export const GlobalSearchSchema = z
  .object({
    query: z
      .string()
      .min(1)
      .max(200)
      .describe("Search query to match across all entities"),
    entityTypes: z
      .array(
        z.enum([
          "PROJECT",
          "TASK",
          "CALENDAR_EVENT",
          "TAG",
          "NOTE",
        ])
      )
      .optional()
      .describe("Limit search to specific entity types (default: all)"),
    ...PaginationFields,
  })
  .strict();
