import { CHARACTER_LIMIT } from "../constants.js";

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  count: number;
  offset: number;
  has_more: boolean;
  next_offset: number | null;
}

export function paginatedResponse<T>(
  items: T[],
  total: number,
  offset: number
): PaginatedResult<T> {
  const has_more = total > offset + items.length;
  return {
    data: items,
    total,
    count: items.length,
    offset,
    has_more,
    next_offset: has_more ? offset + items.length : null,
  };
}

export function toolResponse(data: unknown): {
  content: Array<{ type: "text"; text: string }>;
} {
  let text = JSON.stringify(data, null, 2);
  if (text.length > CHARACTER_LIMIT) {
    const truncated = {
      _truncated: true,
      _message: `Response truncated from ${text.length} characters. Use pagination (limit/offset) or add filters to reduce results.`,
      data,
    };
    text = JSON.stringify(truncated, null, 2).slice(0, CHARACTER_LIMIT);
  }
  return {
    content: [{ type: "text", text }],
  };
}

export function parseJsonField(
  raw: string | null
): Record<string, unknown> | null {
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function dateRangeFilter(
  from?: string,
  to?: string
): { gte?: Date; lte?: Date } | undefined {
  if (!from && !to) return undefined;
  const filter: { gte?: Date; lte?: Date } = {};
  if (from) filter.gte = new Date(from);
  if (to) filter.lte = new Date(to);
  return filter;
}
