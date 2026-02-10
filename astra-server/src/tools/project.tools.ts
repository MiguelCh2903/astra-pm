import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  CreateProjectSchema,
  ListProjectsSchema,
  GetProjectSchema,
  UpdateProjectSchema,
  DeleteProjectSchema,
  GetProjectSummarySchema,
} from "../schemas/index.js";
import { ProjectService } from "../services/project.service.js";
import { handleToolError } from "../lib/errors.js";
import { toolResponse, paginatedResponse } from "../lib/utils.js";

export function registerProjectTools(server: McpServer): void {
  server.registerTool(
    "astra_create_project",
    {
      title: "Create Project",
      description:
        "Create a new project in Astra. Projects are top-level containers that group related tasks, notes, and calendar events. Provide a title (required), and optionally a description, status (ACTIVE, PAUSED, COMPLETED, ARCHIVED - defaults to ACTIVE), priority (LOW, MEDIUM, HIGH, CRITICAL - defaults to MEDIUM), startDate/dueDate (ISO 8601), and tagIds to associate existing tags. Returns the created project with its tags.",
      inputSchema: CreateProjectSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const result = await ProjectService.create(params);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_list_projects",
    {
      title: "List Projects",
      description:
        "List projects with optional filtering and pagination. Filter by status (ACTIVE, PAUSED, COMPLETED, ARCHIVED), priority (LOW, MEDIUM, HIGH, CRITICAL), search (partial match on title), or tagIds (projects with any of the specified tags). Results are ordered by most recently updated first. Returns paginated results with total count, has_more flag, and next_offset for pagination. Use limit (1-100, default 20) and offset (default 0).",
      inputSchema: ListProjectsSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const { items, total } = await ProjectService.list(params);
        return toolResponse(paginatedResponse(items, total, params.offset));
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_get_project",
    {
      title: "Get Project",
      description:
        "Get a single project by its ID. Returns the full project details including associated tags. Throws a not-found error if the project does not exist.",
      inputSchema: GetProjectSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const result = await ProjectService.getById(params.id);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_update_project",
    {
      title: "Update Project",
      description:
        "Update an existing project by ID. All fields are optional - only provided fields will be changed. You can update title, description (null to clear), status, priority, startDate/dueDate (ISO 8601, null to clear), and tagIds (replaces all current tags). When status is set to COMPLETED, completedAt is automatically set. When status changes away from COMPLETED, completedAt is cleared. Returns the updated project with tags.",
      inputSchema: UpdateProjectSchema,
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
        const result = await ProjectService.update(id, data);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_delete_project",
    {
      title: "Delete Project",
      description:
        "Permanently delete a project by ID. Tasks associated with the project will become standalone (not deleted). Notes and calendar events linked to the project will be disassociated. This action cannot be undone.",
      inputSchema: DeleteProjectSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const result = await ProjectService.delete(params.id);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_get_project_summary",
    {
      title: "Get Project Summary",
      description:
        "Get a comprehensive summary/dashboard for a specific project. Returns: the project with tags, task counts grouped by status and priority, total time logged across all tasks (minutes), upcoming calendar events (next 7 days), and the 10 most recent activity log entries related to the project.",
      inputSchema: GetProjectSummarySchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const result = await ProjectService.getSummary(params.id);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );
}
