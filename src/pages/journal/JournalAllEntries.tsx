// JOURNAL V12 — All Entries Page
// Searchable, filterable list of all journal entries.

import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, X, Filter, Calendar, BookOpen, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { useJournalEntries } from "@/hooks/useJournalEntries";
import { Surface } from "@/design-system";
import { Heading, Body, Eyebrow } from "@/design-system";
import { Button } from "@/design-system";
import { ScrollArea } from "@/design-system";

export default function JournalAllEntries() {
  const navigate = useNavigate();
  const { data: entries = [] } = useJournalEntries(undefined, 200);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "recent" | "long" | "mood">("all");

  const filteredEntries = useMemo(() => {
    let result = entries;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((e) =>
        (e.title?.toLowerCase().includes(q)) ||
        (e.content.toLowerCase().includes(q)) ||
        (e.mood?.toLowerCase().includes(q))
      );
    }
    if (filter === "recent") {
      result = result.slice(0, 30);
    } else if (filter === "long") {
      result = result.filter((e) => (e.content?.length || 0) >= 300);
    } else if (filter === "mood") {
      result = result.filter((e) => e.mood);
    }
    return result;
  }, [entries, search, filter]);

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] max-w-3xl mx-auto px-4 pb-8">
      <motion.div
        className="flex items-center justify-between px-1 py-4 shrink-0"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Button variant="ghost" size="icon" onClick={() => navigate("/app/journal")} className="rounded-xl">
          <ChevronRight className="w-5 h-5 rotate-180" />
        </Button>
        <div className="flex-1 text-center">
          <Heading level="h1" className="text-2xl font-bold text-foreground">All Entries</Heading>
          <Body size="sm" color="muted" className="font-body">{entries.length} reflections recorded</Body>
        </div>
        <div className="w-10" />
      </motion.div>

      {/* Search + Filter */}
      <motion.div
        className="space-y-3 px-1"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <label className="flex items-center gap-2 rounded-xl border border-border/30 bg-card/20 px-3 py-2">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your reflections…"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 outline-none"
          />
          {search && <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>}
        </label>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {(["all", "recent", "long", "mood"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-display transition-all ${
                filter === f
                  ? "bg-primary/15 text-primary border border-primary/25"
                  : "glass-subtle text-muted-foreground/70 hover:text-foreground"
              }`}
            >
              {f === "all" && "All"} {f === "recent" && "Recent"} {f === "long" && "Long entries"} {f === "mood" && "With mood"}
            </button>
          ))}
        </div>
      </motion.div>

      <div className="flex-1 overflow-y-auto">
        {filteredEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[50vh] text-center">
            <BookOpen className="w-16 h-16 text-muted-foreground/30 mb-4" />
            <Heading level="h3" className="text-foreground mb-1">No entries match</Heading>
            <Body size="sm" color="muted" className="font-body">Try a different search or filter.</Body>
          </div>
        ) : (
          <ScrollArea className="h-full p-1">
            <div className="space-y-2">
              {filteredEntries.map((entry) => (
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