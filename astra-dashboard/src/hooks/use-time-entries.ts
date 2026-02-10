import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useTimeEntries(params?: {
  taskId?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: ["time-entries", params],
    queryFn: () => api.getTimeEntries(params),
  });
}
