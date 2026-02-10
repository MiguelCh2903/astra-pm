import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useActivity(params?: {
  entityType?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: ["activity", params],
    queryFn: () => api.getActivity(params),
  });
}
