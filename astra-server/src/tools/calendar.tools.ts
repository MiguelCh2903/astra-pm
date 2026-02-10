import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CalendarService } from "../services/calendar.service.js";
import {
  CreateEventSchema,
  ListEventsSchema,
  GetEventSchema,
  UpdateEventSchema,
  DeleteEventSchema,
} from "../schemas/index.js";
import { handleToolError } from "../lib/errors.js";
import { toolResponse, paginatedResponse } from "../lib/utils.js";

export function registerCalendarTools(server: McpServer): void {
  server.registerTool(
    "astra_create_event",
    {
      title: "Create Calendar Event",
      description:
        "Creates a new calendar event. Requires a title and startTime (ISO 8601). " +
        "Optionally accepts description, location, endTime, allDay flag, recurrenceRule (RFC 5545 RRULE), " +
        "and projectId to associate with a project. If both startTime and endTime are provided, " +
        "endTime must be after startTime. Returns the created event object with its generated ID.",
      inputSchema: CreateEventSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const event = await CalendarService.create(params);
        return toolResponse(event);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_list_events",
    {
      title: "List Calendar Events",
      description:
        "Lists calendar events with optional filters. Filter by date range (from/to as ISO 8601), " +
        "projectId, or allDay flag. Results are ordered by startTime ascending and paginated. " +
        "Use limit and offset for pagination. Returns an array of event objects with total count " +
        "and pagination metadata.",
      inputSchema: ListEventsSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const { items, total } = await CalendarService.list(params);
        return toolResponse(paginatedResponse(items, total, params.offset));
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_get_event",
    {
      title: "Get Calendar Event",
      description:
        "Retrieves a single calendar event by its ID. Returns the full event object including " +
        "title, description, location, startTime, endTime, allDay, recurrenceRule, and projectId. " +
        "Throws a not-found error if the event does not exist.",
      inputSchema: GetEventSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const event = await CalendarService.getById(params.id);
        return toolResponse(event);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_update_event",
    {
      title: "Update Calendar Event",
      description:
        "Updates an existing calendar event by ID. All fields except id are optional -- only " +
        "provided fields are changed. Supports updating title, description, location, startTime, " +
        "endTime, allDay, recurrenceRule, and projectId. Set nullable fields to null to clear them. " +
        "Validates that endTime is after startTime when both are present (including merged values). " +
        "Returns the updated event object.",
      inputSchema: UpdateEventSchema,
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
        const event = await CalendarService.update(id, data);
        return toolResponse(event);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_delete_event",
    {
      title: "Delete Calendar Event",
      description:
        "Permanently deletes a calendar event by its ID. This action cannot be undone. " +
        "Returns the deleted event's ID as confirmation. Throws a not-found error if the " +
        "event does not exist.",
      inputSchema: DeleteEventSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const result = await CalendarService.delete(params.id);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );
}
