import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useEvents(params?: {
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: ["events", params?.from, params?.to],
    queryFn: () => api.getEvents(params),
  });
}
