import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useProjects(params?: {
  status?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: ["projects", params],
    queryFn: () => api.getProjects(params),
  });
}
