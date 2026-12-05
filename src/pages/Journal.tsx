// JOURNAL V12 — Main Journal Home
// The primary entry point: writing canvas first, then inner world overview, then explore.

import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  PenLine, Clock, Heart, Brain, Zap, Lightbulb, Search, ArrowRight,
  Users, BookOpen, Eye, Compass, Layers, Sparkles, MessageCircle,
} from "lucide-react";
import { Button } from "@/design-system";
import { Surface } from "@/design-system";
import { Heading, Body, Eyebrow } from "@/design-system";
import { useJournalEntries } from "@/hooks/useJournalEntries";
import { useJournalThemes, useJournalInsights } from "@/hooks/journal";
import { WritingCanvas } from "@/components/journal/WritingCanvas";
import { format } from "date-fns";

const SECTIONS = [
  { id: "today", label: "Today", icon: PenLine, path: "/app/journal" },
  { id: "entries", label: "All Entries", icon: BookOpen, path: "/app/journal/entries" },
  { id: "explorer", label: "Inner Explorer", icon: Compass, path: "/app/journal/explore" },
  { id: "observation", label: "Observation", icon: Eye, path: "/app/journal/observation" },
  { id: "self-inquiry", label: "Self-Inquiry", icon: Lightbulb, path: "/app/journal/self-inquiry" },
  { id: "emotions", label: "Emotional Landscape", icon: Heart, path: "/app/journal/emotions" },
  { id: "thoughts", label: "Thought Patterns", icon: Brain, path: "/app/journal/thoughts" },
  { id: "memories", label: "Memories", icon: Clock, path: "/app/journal/memories" },
  { id: "discoveries", label: "Discoveries", icon: Sparkles, path: "/app/journal/discoveries" },
  { id: "graph", label: "Knowledge Graph", icon: Layers, path: "/app/journal/graph" },
  { id: "insights", label: "Insights", icon: Zap, path: "/app/journal/insights" },
] as const;

export default function Journal() {
  const navigate = useNavigate();
  const { data: entries = [] } = useJournalEntries(undefined, 100);
  const { data: themes = [] } = useJournalThemes();
  const { data: insights = [] } = useJournalInsights();

  // Recent entries for "Today" and inner world
  const recentEntries = useMemo(() => entries.slice(0, 5), [entries]);
  const significantEntries = useMemo(() =>
    entries.filter((e) => (e.content?.length || 0) >= 200 || e.mood?.includes("Inspired") || e.mood?.includes("Heavy") || e.mood?.includes("Grateful")).slice(0, 4),
    [entries],
  );

  // Emerging patterns from themes
  const emergingThemes = useMemo(() => themes.slice(0, 5), [themes]);
  const activeInsights = useMemo(() => insights.filter((i) => i.status === "active").slice(0, 3), [insights]);

  // Unexplored: entries without analysis
  const unexploredCount = useMemo(() => entries.filter((e) => e.content && e.content.length > 50).length, [entries]);

  return (
    <div className="relative flex flex-col h-[calc(100vh-3.5rem)] max-w-5xl mx-auto px-4 pb-8">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between px-1 py-4 shrink-0 gap-3"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="min-w-0">
          <Heading level="h1" className="text-2xl md:text-3xl font-bold text-foreground tracking-tight mb-1">
            Journal
          </Heading>
          <Body size="sm" color="muted" className="font-body">
            Your inner world, unfolding. A space to notice what is happening within.
          </Body>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <Link to="/app/journal/entries" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-subtle text-xs font-display text-muted-foreground/70 hover:text-foreground transition-colors">
            <Clock className="w-3.5 h-3.5" />
            All entries
          </Link>
        </div>
      </motion.div>

      <div className="mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {SECTIONS.filter((section) => section.id !== "today").map((section) => (
          <Link
            key={section.id}
            to={section.path}
            className="whitespace-nowrap rounded-full border border-border/25 bg-background/35 px-3 py-1.5 text-[11px] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
          >
            {section.label}
          </Link>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-6">
        {/* WRITING CANVAS — Primary Experience */}
        <WritingCanvas />

        {/* INNER WORLD OVERVIEW */}
        <motion.section
          className="space-y-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <Eyebrow color="primary">Your Inner World</Eyebrow>
              <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">
                What is emerging
              </Heading>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Recent Reflections */}
            <Surface variant="glass" padding="md" className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" />
                  <Eyebrow color="default">Recent Reflections</Eyebrow>
                </div>
                <Link to="/app/journal/entries" className="text-xs text-primary/80 hover:text-primary font-display">View all →</Link>
              </div>
              {recentEntries.length === 0 ? (
                <Body size="sm" color="muted" className="font-body">No entries yet. Write your first one above.</Body>
              ) : (
                <div className="space-y-2">
                  {recentEntries.map((entry) => (
                    <Link
                      key={entry.id}
                      to={`/app/journal/entry/${entry.id}`}
                      className="block group"
                    >
                      <div className="flex items-center justify-between">
                        <Heading level="h4" className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                          {entry.title || "Journal Entry"}
                        </Heading>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {format(new Date(entry.created_at), "MMM d")}
                        </span>
                      </div>
                      <Body size="xs" color="muted" className="font-body line-clamp-2 mt-0.5">
                        {entry.content}
                      </Body>
                    </Link>
                  ))}
                </div>
              )}
            </Surface>

            {/* Patterns Emerging */}
            <Surface variant="glass" padding="md" className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-violet-300" />
                  <Eyebrow color="default">Patterns Emerging</Eyebrow>
                </div>
                <Link to="/app/journal/thoughts" className="text-xs text-primary/80 hover:text-primary font-display">Explore →</Link>
              </div>
              {emergingThemes.length === 0 ? (
                <Body size="sm" color="muted" className="font-body">Themes will appear as you write more.</Body>
              ) : (
                <div className="space-y-2">
                  {emergingThemes.map((theme) => (
                    <Link
                      key={theme.id}
                      to={`/app/journal/thoughts?theme=${theme.slug}`}
                      className="block p-2 rounded-xl glass-subtle group hover:border-primary/20 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <Heading level="h4" className="text-sm font-medium text-foreground group-hover:text-primary">
                          {theme.name}
                        </Heading>
                        <span className="text-[10px] text-muted-foreground">{theme.entry_count} entries</span>
                      </div>
                      {theme.description && (
                        <Body size="xs" color="muted" className="font-body mt-1 line-clamp-1">
                          {theme.description}
                        </Body>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </Surface>

            {/* Things Worth Noticing (Insights) */}
            <Surface variant="glass" padding="md" className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-300" />
                  <Eyebrow color="default">Things Worth Noticing</Eyebrow>
                </div>
                <Link to="/app/journal/insights" className="text-xs text-primary/80 hover:text-primary font-display">View all →</Link>
              </div>
              {activeInsights.length === 0 ? (
                <Body size="sm" color="muted" className="font-body">Insights emerge from longitudinal patterns.</Body>
              ) : (
                <div className="space-y-2">
                  {activeInsights.map((insight) => (
                    <div key={insight.id} className="p-2 rounded-xl glass-subtle border border-amber-300/10">
                      <Body size="sm" color="default" className="font-body italic leading-relaxed">
                        {insight.statement}
                      </Body>
                      <Body size="xs" color="muted" className="font-body mt-1">
                        {insight.explanation}
                      </Body>
                    </div>
                  ))}
                </div>
              )}
            </Surface>

            {/* Unexplored Thoughts */}
            <Surface variant="glass" padding="md" className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-sky-300" />
                  <Eyebrow color="default">Unexplored Thoughts</Eyebrow>
                </div>
                <Link to="/app/journal/explore" className="text-xs text-primary/80 hover:text-primary font-display">Begin →</Link>
              </div>
              <Body size="sm" color="muted" className="font-body mb-2">
                {unexploredCount} entries waiting for deeper exploration.
              </Body>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl text-[11px] font-display h-7 px-3"
                  onClick={() => navigate("/app/journal/explore?method=observe_thought")}
                >
                  <Eye className="w-3 h-3 mr-1" />
                  Observe a Thought
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl text-[11px] font-display h-7 px-3"
                  onClick={() => navigate("/app/journal/explore?method=what_is_this_thought")}
                >
                  <Lightbulb className="w-3 h-3 mr-1" />
                  Inquire into a Thought
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl text-[11px] font-display h-7 px-3"
                  onClick={() => navigate("/app/journal/explore?method=explore_anxiety")}
                >
                  <Heart className="w-3 h-3 mr-1" />
                  Explore an Emotion
                </Button>
              </div>
            </Surface>
          </div>
        </motion.section>

        {/* EXPLORE SECTION — Quick access to exploration families */}
        <motion.section
          className="space-y-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <Eyebrow color="primary">Explore</Eyebrow>
              <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">
                Guided inner exploration
              </Heading>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { id: "observation", label: "Observation", icon: Eye, color: "text-sky-300", path: "/app/journal/observation" },
              { id: "self-inquiry", label: "Self-Inquiry", icon: Lightbulb, color: "text-violet-300", path: "/app/journal/self-inquiry" },
              { id: "neti-neti", label: "Neti Neti", icon: Compass, color: "text-amber-300", path: "/app/journal/explore?method=neti_neti" },
              { id: "emotions", label: "Emotions", icon: Heart, color: "text-rose-300", path: "/app/journal/emotions" },
              { id: "thoughts", label: "Thoughts", icon: Brain, color: "text-emerald-300", path: "/app/journal/thoughts" },
              { id: "memories", label: "Memories", icon: Clock, color: "text-indigo-300", path: "/app/journal/memories" },
              { id: "integration", label: "Integration", icon: Sparkles, color: "text-amber-200", path: "/app/journal/discoveries" },
            ].map((section) => (
              <Link
                key={section.id}
                to={section.path}
                className="group relative p-4 rounded-2xl glass-card border border-border/20 hover:border-primary/20 transition-all"
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-3 ${section.color}`}>
                  <section.icon className="w-4 h-4 text-white" />
                </div>
                <Heading level="h4" className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {section.label}
                </Heading>
                <ArrowRight className="absolute bottom-3 right-3 w-4 h-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
              </Link>
            ))}
          </div>
        </motion.section>

        {/* SIGNIFICANT MEMORIES */}
        {significantEntries.length > 0 && (
          <motion.section
            className="space-y-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <Eyebrow color="primary">Memories</Eyebrow>
                <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">
                  Entries that carried weight
                </Heading>
              </div>
              <Link to="/app/journal/memories" className="text-xs text-primary/80 hover:text-primary font-display">View all →</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {significantEntries.map((entry) => (
                <Link
                  key={entry.id}
                  to={`/app/journal/entry/${entry.id}`}
                  className="group p-4 rounded-2xl glass-card border border-border/20 hover:border-primary/20 transition-all"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-muted-foreground">
                      {format(new Date(entry.created_at), "MMM d, yyyy")}
                    </span>
                    {entry.mood && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                        {entry.mood}
                      </span>
                    )}
                  </div>
                  <Heading level="h4" className="text-sm font-medium text-foreground mb-1 line-clamp-1">
                    {entry.title || "Journal Entry"}
                  </Heading>
                  <Body size="sm" color="muted" className="font-body line-clamp-3">
                    {entry.content}
                  </Body>
                </Link>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}