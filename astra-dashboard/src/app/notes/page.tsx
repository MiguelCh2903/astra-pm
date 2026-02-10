"use client";

import { format } from "date-fns";
import { FileText } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useNotes } from "@/hooks/use-notes";

export default function NotesPage() {
  const { data, isLoading } = useNotes({ limit: 50 });
  const notes = data?.data ?? [];

  return (
    <DashboardShell>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">{notes.length} notes</p>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
            <FileText className="h-12 w-12 opacity-30" />
            <p className="text-sm">No notes yet. Create notes via MCP.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
              <Card key={note.id} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col p-4">
                  <p className="flex-1 text-sm text-foreground leading-relaxed line-clamp-6 whitespace-pre-wrap">
                    {note.content}
                  </p>
                  <p className="mt-3 text-xs text-muted-foreground border-t border-border pt-2">
                    {format(new Date(note.createdAt), "MMM d, yyyy · HH:mm")}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
