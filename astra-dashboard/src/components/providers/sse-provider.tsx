"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function SSEProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  useEffect(() => {
    let eventSource: EventSource | null = null;
    let retryTimeout: ReturnType<typeof setTimeout> | null = null;

    function connect() {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
      eventSource = new EventSource(`${apiBase}/api/sse`);

      eventSource.addEventListener("data-change", (event) => {
        try {
          const data = JSON.parse(event.data);
          const entityType: string = data?.entityType || "";

          // Always invalidate dashboard and activity
          queryClient.invalidateQueries({ queryKey: ["dashboard"] });
          queryClient.invalidateQueries({ queryKey: ["activity"] });

          switch (entityType) {
            case "TASK":
              queryClient.invalidateQueries({ queryKey: ["tasks"] });
              break;
            case "PROJECT":
              queryClient.invalidateQueries({ queryKey: ["projects"] });
              break;
            case "CALENDAR_EVENT":
              queryClient.invalidateQueries({ queryKey: ["events"] });
              break;
            case "TIME_ENTRY":
              queryClient.invalidateQueries({ queryKey: ["time-entries"] });
              queryClient.invalidateQueries({ queryKey: ["tasks"] });
              break;
          }
        } catch {
          // Ignore malformed events
        }
      });

      eventSource.onerror = () => {
        eventSource?.close();
        retryTimeout = setTimeout(connect, 5000);
      };
    }

    connect();

    return () => {
      eventSource?.close();
      if (retryTimeout) clearTimeout(retryTimeout);
    };
  }, [queryClient]);

  return <>{children}</>;
}
