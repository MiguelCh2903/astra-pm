import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useTasks(params?: {
  status?: string;
  projectId?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: ["tasks", params],
    queryFn: () => api.getTasks(params),
  });
}
