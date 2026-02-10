import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerProjectTools } from "./tools/project.tools.js";
import { registerTaskTools } from "./tools/task.tools.js";
import { registerCalendarTools } from "./tools/calendar.tools.js";
import { registerTagTools } from "./tools/tag.tools.js";
import { registerNoteTools } from "./tools/note.tools.js";
import { registerTimeEntryTools } from "./tools/time-entry.tools.js";
import { registerDashboardTools } from "./tools/dashboard.tools.js";

export function createServer(): McpServer {
  const server = new McpServer({
    name: "astra-mcp-server",
    version: "1.0.0",
  });

  registerProjectTools(server);
  registerTaskTools(server);
  registerCalendarTools(server);
  registerTagTools(server);
  registerNoteTools(server);
  registerTimeEntryTools(server);
  registerDashboardTools(server);

  return server;
}
