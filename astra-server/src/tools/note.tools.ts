import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { NoteService } from "../services/note.service.js";
import {
  CreateNoteSchema,
  ListNotesSchema,
  GetNoteSchema,
  UpdateNoteSchema,
  DeleteNoteSchema,
} from "../schemas/index.js";
import { handleToolError } from "../lib/errors.js";
import { toolResponse, paginatedResponse } from "../lib/utils.js";

export function registerNoteTools(server: McpServer): void {
  server.registerTool(
    "astra_create_note",
    {
      title: "Create Note",
      description:
        "Creates a new note with text content (plain text or markdown, up to 10000 characters). " +
        "Optionally associate the note with a task via taskId and/or a project via projectId. " +
        "Returns the created note object with its generated ID, timestamps, and associations.",
      inputSchema: CreateNoteSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const note = await NoteService.create(params);
        return toolResponse(note);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_list_notes",
    {
      title: "List Notes",
      description:
        "Lists notes with optional filters. Filter by taskId, projectId, or search in content " +
        "(partial, case-insensitive match). Results are ordered by most recently updated first " +
        "and paginated. Use limit and offset for pagination. Returns note objects with total " +
        "count and pagination metadata.",
      inputSchema: ListNotesSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const { items, total } = await NoteService.list(params);
        return toolResponse(paginatedResponse(items, total, params.offset));
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_get_note",
    {
      title: "Get Note",
      description:
        "Retrieves a single note by its ID. Returns the full note object including content, " +
        "taskId, projectId, and timestamps. Throws a not-found error if the note does not exist.",
      inputSchema: GetNoteSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const note = await NoteService.getById(params.id);
        return toolResponse(note);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_update_note",
    {
      title: "Update Note",
      description:
        "Updates an existing note by ID. All fields except id are optional -- only provided " +
        "fields are changed. Supports updating content, taskId, and projectId. Set taskId or " +
        "projectId to null to disassociate the note from a task or project. Returns the " +
        "updated note object.",
      inputSchema: UpdateNoteSchema,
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
        const note = await NoteService.update(id, data);
        return toolResponse(note);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_delete_note",
    {
      title: "Delete Note",
      description:
        "Permanently deletes a note by its ID. This action cannot be undone. Returns the " +
        "deleted note's ID as confirmation. Throws a not-found error if the note does not exist.",
      inputSchema: DeleteNoteSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const result = await NoteService.delete(params.id);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );
}
