import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { handleToolError } from "../lib/errors.js";
import {
  paginatedResponse,
  toolResponse,
  parseJsonField,
} from "../lib/utils.js";
import { ActivityService } from "../services/activity.service.js";
import { DashboardService } from "../services/dashboard.service.js";
import {
  GetDashboardSchema,
  GetActivityLogSchema,
  GlobalSearchSchema,
} from "../schemas/index.js";

export function registerDashboardTools(server: McpServer): void {
  server.registerTool(
    "astra_get_dashboard",
    {
      title: "Get Dashboard",
      description:
        "Get a comprehensive dashboard summary including task counts by status/priority, overdue tasks, upcoming events, recent activity, active projects count, and today's logged time in minutes.",
      inputSchema: GetDashboardSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const summary = await DashboardService.getSummary(
          params.upcomingDays,
          params.recentActivityCount
        );
        return toolResponse(summary);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_get_activity_log",
    {
      title: "Get Activity Log",
      description:
        "Retrieve a paginated activity log with optional filters by entity type (PROJECT, TASK, CALENDAR_EVENT, TAG, NOTE, TIME_ENTRY) and entity ID. Each entry records what entity was affected, what action was taken, and a details JSON with specifics.",
      inputSchema: GetActivityLogSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const { entries, total } = await ActivityService.list(params);

        const mapped = entries.map((e) => ({
          id: e.id,
          entityType: e.entityType,
          entityId: e.entityId,
          action: e.action,
          details: parseJsonField(e.details),
          timestamp: e.timestamp.toISOString(),
        }));

        return toolResponse(paginatedResponse(mapped, total, params.offset));
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_search",
    {
      title: "Global Search",
      description:
        "Search across all entity types (projects, tasks, calendar events, tags, notes) with a single query string. Returns a unified list of results with entity type, ID, title, snippet, and matched field. Optionally restrict to specific entity types.",
      inputSchema: GlobalSearchSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const { query, entityTypes, limit, offset } = params;
        const { results, total } = await DashboardService.globalSearch(
          query,
          entityTypes,
          limit,
          offset
        );

        return toolResponse(paginatedResponse(results, total, offset));
      } catch (error) {
        return handleToolError(error);
      }
    }
  );
}
