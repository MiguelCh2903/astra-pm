import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useNotes(params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ["notes", params],
    queryFn: () => api.getNotes(params),
  });
}
