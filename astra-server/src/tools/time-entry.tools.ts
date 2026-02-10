import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TimeEntryService } from "../services/time-entry.service.js";
import {
  LogTimeSchema,
  ListTimeEntriesSchema,
  UpdateTimeEntrySchema,
  DeleteTimeEntrySchema,
} from "../schemas/index.js";
import { handleToolError } from "../lib/errors.js";
import { toolResponse, paginatedResponse } from "../lib/utils.js";

export function registerTimeEntryTools(server: McpServer): void {
  server.registerTool(
    "astra_log_time",
    {
      title: "Log Time Entry",
      description:
        "Logs a time entry against a task. Requires taskId and startTime (ISO 8601). " +
        "Provide either endTime (ISO 8601) or durationMinutes. If endTime is provided, " +
        "durationMinutes is automatically calculated from the difference between startTime " +
        "and endTime. If neither endTime nor durationMinutes is provided, a validation error " +
        "is returned. Optionally include a description of the work performed. The referenced " +
        "task must exist. Returns the created time entry object.",
      inputSchema: LogTimeSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const entry = await TimeEntryService.create(params);
        return toolResponse(entry);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_list_time_entries",
    {
      title: "List Time Entries",
      description:
        "Lists time entries with optional filters. Filter by taskId or date range (from/to as " +
        "ISO 8601 on startTime). Each entry includes the associated task's id and title. " +
        "Results are ordered by startTime descending (most recent first) and paginated. " +
        "Use limit and offset for pagination. Returns time entry objects with total count " +
        "and pagination metadata.",
      inputSchema: ListTimeEntriesSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const { items, total } = await TimeEntryService.list(params);
        return toolResponse(paginatedResponse(items, total, params.offset));
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_update_time_entry",
    {
      title: "Update Time Entry",
      description:
        "Updates an existing time entry by ID. All fields except id are optional -- only " +
        "provided fields are changed. Supports updating description, startTime, endTime, " +
        "and durationMinutes. Set description or endTime to null to clear them. When both " +
        "startTime and endTime are present (including merged values from existing data), " +
        "durationMinutes is automatically recalculated. Returns the updated time entry object.",
      inputSchema: UpdateTimeEntrySchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const { id, ...data } = params;
        const entry = await TimeEntryService.update(id, data);
        return toolResponse(entry);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_delete_time_entry",
    {
      title: "Delete Time Entry",
      description:
        "Permanently deletes a time entry by its ID. This action cannot be undone. " +
        "Returns the deleted time entry's ID as confirmation. Throws a not-found error " +
        "if the time entry does not exist.",
      inputSchema: DeleteTimeEntrySchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const result = await TimeEntryService.delete(params.id);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );
}
