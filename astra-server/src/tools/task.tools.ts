import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  CreateTaskSchema,
  ListTasksSchema,
  GetTaskSchema,
  UpdateTaskSchema,
  DeleteTaskSchema,
  MoveTaskSchema,
  SearchTasksSchema,
} from "../schemas/index.js";
import { TaskService } from "../services/task.service.js";
import { handleToolError } from "../lib/errors.js";
import { toolResponse, paginatedResponse } from "../lib/utils.js";

export function registerTaskTools(server: McpServer): void {
  server.registerTool(
    "astra_create_task",
    {
      title: "Create Task",
      description:
        "Create a new task. Tasks can be standalone or belong to a project (via projectId). Tasks can also be subtasks of another task (via parentId). Provide a title (required), and optionally description, status (TODO, IN_PROGRESS, IN_REVIEW, BLOCKED, DONE, CANCELLED - defaults to TODO), priority (LOW, MEDIUM, HIGH, CRITICAL - defaults to MEDIUM), dueDate/startDate (ISO 8601), estimatedMinutes, sortOrder (lower = higher in list, default 0), projectId, parentId, and tagIds. Returns the created task with tags.",
      inputSchema: CreateTaskSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const result = await TaskService.create(params);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_list_tasks",
    {
      title: "List Tasks",
      description:
        'List tasks with rich filtering and pagination. Filter by projectId, parentId (null for top-level only), status (single or array like ["TODO","IN_PROGRESS"]), priority, tagIds (tasks with any of these tags), dueDateFrom/dueDateTo (ISO 8601), search (partial match on title/description), or standalone (true for tasks with no project). Ordered by sortOrder ascending then createdAt descending. Paginated.',
      inputSchema: ListTasksSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const { items, total } = await TaskService.list(params);
        return toolResponse(paginatedResponse(items, total, params.offset));
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_get_task",
    {
      title: "Get Task",
      description:
        "Get a single task by its ID. Returns the full task details including associated tags, subtasks, time entries, and notes.",
      inputSchema: GetTaskSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const result = await TaskService.getById(params.id);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_update_task",
    {
      title: "Update Task",
      description:
        "Update an existing task by ID. All fields optional - only provided fields change. When status set to DONE, completedAt is auto-set. When status moves away from DONE, completedAt is cleared. Pass tagIds to replace all current tags. Returns the updated task with tags.",
      inputSchema: UpdateTaskSchema,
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
        const result = await TaskService.update(id, data);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_delete_task",
    {
      title: "Delete Task",
      description:
        "Permanently delete a task by ID. Subtasks become orphaned (parentId set to null). Time entries are cascade-deleted. Notes are disassociated. This action cannot be undone.",
      inputSchema: DeleteTaskSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const result = await TaskService.delete(params.id);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_move_task",
    {
      title: "Move Task",
      description:
        "Move a task to a different project or parent task. Pass projectId to change project (null to make standalone). Pass parentId to change parent (null to make top-level). Validates no circular parent chains. Both fields optional.",
      inputSchema: MoveTaskSchema,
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
        const result = await TaskService.move(id, data);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_search_tasks",
    {
      title: "Search Tasks",
      description:
        "Search tasks by text query. Matches against task title and description (partial, case-insensitive). Returns paginated results with tags. For more advanced filtering use astra_list_tasks instead.",
      inputSchema: SearchTasksSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const { items, total } = await TaskService.search(params);
        return toolResponse(paginatedResponse(items, total, params.offset));
      } catch (error) {
        return handleToolError(error);
      }
    }
  );
}
