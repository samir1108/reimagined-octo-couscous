// JOURNAL V12 — Memories Page
// Significant entries that carried weight — longer reflections and charged moods.

import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, Heart, Sparkles, BookOpen, ChevronRight, Filter } from "lucide-react";
import { format } from "date-fns";
import { useJournalEntries } from "@/hooks/useJournalEntries";
import { Surface } from "@/design-system";
import { Heading, Body, Eyebrow } from "@/design-system";
import { Button } from "@/design-system";
import { ScrollArea } from "@/design-system";

export default function JournalMemories() {
  const navigate = useNavigate();
  const { data: entries = [] } = useJournalEntries(undefined, 200);

  const significantEntries = useMemo(() =>
    entries.filter((e) =>
      (e.content?.length || 0) >= 200 ||
      e.mood?.includes("Inspired") ||
      e.mood?.includes("Heavy") ||
      e.mood?.includes("Grateful") ||
      e.mood?.includes("Peaceful") ||
      e.mood?.includes("Restless")
    ).slice(0, 50),
    [entries],
  );

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] max-w-3xl mx-auto px-4 pb-8">
      <motion.div
        className="flex items-center justify-between px-1 py-4 shrink-0"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Button variant="ghost" size="icon" onClick={() => navigate("/app/journal")} className="rounded-xl">
          <ArrowLeft className="w-5 h-5 rotate-180" />
        </Button>
        <div className="flex-1 text-center">
          <Heading level="h1" className="text-2xl font-bold text-foreground">Memories</Heading>
          <Body size="sm" color="muted" className="font-body">Entries that carried weight</Body>
        </div>
        <div className="w-10" />
      </motion.div>

      <div className="flex-1 overflow-y-auto space-y-4">
        {significantEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[50vh] text-center">
            <Clock className="w-16 h-16 text-muted-foreground/30 mb-4" />
            <Heading level="h3" className="text-foreground">No memories yet</Heading>
            <Body size="sm" color="muted" className="font-body mt-1">Write longer reflections or entries with charged moods to see them appear here.</Body>
          </div>
        ) : (
          <ScrollArea className="h-[calc(100%-120px)] p-1">
            <div className="space-y-3">
              {significantEntries.map((entry) => (
                <Link
                  key={entry.id}
                  to={`/app/journal/entry/${entry.id}`}
                  className="block group"
                >
                  <Surface variant="glass" padding="md" className="hover:border-primary/20 transition-all">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <Heading level="h4" className="text-sm font-medium text-foreground group-hover:text-primary truncate">
                            {entry.title || "Journal Entry"}
                          </Heading>
                          {entry.mood && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary shrink-0">
                              {entry.mood}
                            </span>
                          )}
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 shrink-0">
                            Memory
                          </span>
                        </div>
                        <Body size="sm" color="muted" className="font-body line-clamp-3 mb-2">
                          {entry.content}
                        </Body>
                        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                          <span>{format(new Date(entry.created_at), "MMM d, yyyy · h:mm a")}</span>
                          <span>{entry.content.length} chars</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                    </div>
                  </Surface>
                </Link>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}