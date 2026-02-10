import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TagService } from "../services/tag.service.js";
import {
  CreateTagSchema,
  ListTagsSchema,
  UpdateTagSchema,
  DeleteTagSchema,
} from "../schemas/index.js";
import { handleToolError } from "../lib/errors.js";
import { toolResponse, paginatedResponse } from "../lib/utils.js";

export function registerTagTools(server: McpServer): void {
  server.registerTool(
    "astra_create_tag",
    {
      title: "Create Tag",
      description:
        "Creates a new tag with a unique name and optional hex color code (e.g. '#FF5733'). " +
        "Tag names must be unique -- attempting to create a duplicate returns a conflict error. " +
        "Tags can be associated with tasks and projects after creation. Returns the created tag " +
        "object with its generated ID.",
      inputSchema: CreateTagSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const tag = await TagService.create(params);
        return toolResponse(tag);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_list_tags",
    {
      title: "List Tags",
      description:
        "Lists all tags with optional search filter on name (partial, case-insensitive match). " +
        "Set includeCounts to true to include the number of associated tasks and projects for " +
        "each tag. Results are ordered alphabetically by name and paginated. Use limit and offset " +
        "for pagination. Returns tag objects with total count and pagination metadata.",
      inputSchema: ListTagsSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const { items, total } = await TagService.list(params);
        return toolResponse(paginatedResponse(items, total, params.offset));
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_update_tag",
    {
      title: "Update Tag",
      description:
        "Updates an existing tag by ID. Supports changing the name and/or color. " +
        "Set color to null to clear it. Tag names must remain unique -- a conflict error " +
        "is returned if the new name is already in use by another tag. Returns the updated " +
        "tag object.",
      inputSchema: UpdateTagSchema,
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
        const tag = await TagService.update(id, data);
        return toolResponse(tag);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );

  server.registerTool(
    "astra_delete_tag",
    {
      title: "Delete Tag",
      description:
        "Permanently deletes a tag by its ID. This removes the tag from all associated " +
        "tasks and projects. This action cannot be undone. Returns the deleted tag's ID " +
        "as confirmation. Throws a not-found error if the tag does not exist.",
      inputSchema: DeleteTagSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (params) => {
      try {
        const result = await TagService.delete(params.id);
        return toolResponse(result);
      } catch (error) {
        return handleToolError(error);
      }
    }
  );
}
