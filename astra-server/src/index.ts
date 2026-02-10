#!/usr/bin/env node

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server.js";

async function main(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Astra MCP server running via stdio");
}

main().catch((error: unknown) => {
  console.error("Fatal error starting Astra MCP server:", error);
  process.exit(1);
});
