import type { Request, Response } from "express";
import prisma from "../../lib/prisma.js";

interface SSEClient {
  id: string;
  res: Response;
}

const clients: SSEClient[] = [];
let lastTimestamp: Date = new Date();
let pollInterval: ReturnType<typeof setInterval> | null = null;
let heartbeatInterval: ReturnType<typeof setInterval> | null = null;

function broadcastEvent(eventName: string, data: string): void {
  for (const client of clients) {
    client.res.write(`event: ${eventName}\ndata: ${data}\n\n`);
  }
}

async function pollActivityLog(): Promise<void> {
  if (clients.length === 0) return;

  try {
    const entries = await prisma.activityLog.findMany({
      where: { timestamp: { gt: lastTimestamp } },
      orderBy: { timestamp: "asc" },
    });

    if (entries.length > 0) {
      lastTimestamp = entries[entries.length - 1].timestamp;

      for (const entry of entries) {
        const event = {
          entityType: entry.entityType,
          entityId: entry.entityId,
          action: entry.action,
          timestamp: entry.timestamp.toISOString(),
        };
        broadcastEvent("data-change", JSON.stringify(event));
      }
    }
  } catch (error) {
    console.error("SSE poll error:", error);
  }
}

function startPolling(): void {
  if (pollInterval) return;
  lastTimestamp = new Date();
  pollInterval = setInterval(pollActivityLog, 3000);
  heartbeatInterval = setInterval(() => {
    // Heartbeat comment to keep connection alive
    for (const client of clients) {
      client.res.write(": ping\n\n");
    }
  }, 30000);
}

function stopPolling(): void {
  if (pollInterval) {
    clearInterval(pollInterval);
    pollInterval = null;
  }
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
}

export function handleSSE(req: Request, res: Response): void {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  const clientId = crypto.randomUUID();
  const client: SSEClient = { id: clientId, res };
  clients.push(client);

  if (clients.length === 1) {
    startPolling();
  }

  // Send initial connection event
  res.write(`event: connected\ndata: ${JSON.stringify({ clientId })}\n\n`);

  req.on("close", () => {
    const index = clients.findIndex((c) => c.id === clientId);
    if (index !== -1) {
      clients.splice(index, 1);
    }
    if (clients.length === 0) {
      stopPolling();
    }
  });
}
