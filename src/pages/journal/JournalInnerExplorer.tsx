// JOURNAL V12 — Inner Explorer Page
// Multi-turn exploration chat with methodology-aware AI guide.

import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Send, Loader2, Sparkles, MessageCircle,
  Eye, Lightbulb, Compass, Heart, Brain, Clock, Zap,
  ChevronDown, X, BookmarkPlus, CheckCircle2,
} from "lucide-react";
import { useJournalEntries } from "@/hooks/useJournalEntries";
import { useJournalThemes } from "@/hooks/journal";
import { useStartExploration, useExploreMessage, useExplorationMessages, useCompleteExploration, useAddObservation } from "@/hooks/journal";
import { EXPLORATION_METHODS, methodsByFamily, getExplorationMethod, ExplorationFamily, EXPLORATION_FAMILIES } from "@/data/journal/explorationRegistry";
import { Surface } from "@/design-system";
import { Heading, Body, Eyebrow } from "@/design-system";
import { Button } from "@/design-system";
import { ScrollArea } from "@/design-system";
import { Textarea } from "@/design-system";

// Helper to render family icon
function FamilyIcon({ family, className = "" }: { family: ExplorationFamily; className?: string }) {
  const icons: Record<ExplorationFamily, React.ReactNode> = {
    observation: <Eye className={className} />,
    self_inquiry: <Lightbulb className={className} />,
    neti_neti: <Compass className={className} />,
    emotional: <Heart className={className} />,
    cognitive: <Brain className={className} />,
    memory: <Clock className={className} />,
    integration: <Zap className={className} />,
  };
  return icons[family] || <Sparkles className={className} />;
}

export default function JournalInnerExplorer() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const presetMethod = searchParams.get("method");
  const presetEntryId = searchParams.get("entry");

  const { data: entries = [] } = useJournalEntries(undefined, 50);
  const { data: themes = [] } = useJournalThemes();
  const startExploration = useStartExploration();
  const sendMessage = useExploreMessage();
  const completeExploration = useCompleteExploration();
  const addObservation = useAddObservation();

  const [activeMethodId, setActiveMethodId] = useState<string>(presetMethod || "observe_thought");
  const [explorationId, setExplorationId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showMethodPicker, setShowMethodPicker] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summaryText, setSummaryText] = useState("");
  const [observationText, setObservationText] = useState("");
  const [selectedFamily, setSelectedFamily] = useState<ExplorationFamily>("observation");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeMethod = getExplorationMethod(activeMethodId);
  const familyMethods = methodsByFamily(selectedFamily);
  const { data: explorationMessages = [] } = useExplorationMessages(explorationId);

  // Auto-start exploration when method changes
  useEffect(() => {
    if (activeMethodId) {
      const method = getExplorationMethod(activeMethodId);
      if (method) {
        startExploration.mutate(
          {
            methodId: method.id,
            methodFamily: method.family,
            title: method.title,
            entryId: presetEntryId || undefined,
            source: "entry",
          },
          { onSuccess: (started) => setExplorationId(started?.id ?? null) },
        );
      }
    }
  }, [activeMethodId, presetEntryId, startExploration]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [explorationMessages]);

  const handleSend = useCallback(async () => {
    if (!message.trim() || !explorationId || isLoading) return;
    setIsLoading(true);
    const userMsg = message;
    setMessage("");
    try {
      await sendMessage.mutateAsync({
        explorationId,
        methodId: activeMethodId,
        message: userMsg,
        history: explorationMessages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [message, explorationId, activeMethodId, explorationMessages, sendMessage, isLoading]);

  const handleSaveObservation = () => {
    const text = observationText.trim();
    if (!text || !explorationId) return;
    addObservation.mutate(
      { text, explorationId, methodId: activeMethodId },
      { onSuccess: () => setObservationText("") },
    );
  };

  const handleFinish = () => {
    if (!explorationId || !activeMethod) return;
    const summary = summaryText.trim() ||
      `${activeMethod.title}: ${explorationMessages.filter((m) => m.role === "user").slice(-3).map((m) => m.content).join(" / ")}`;
    completeExploration.mutate(
      { id: explorationId, summary },
      {
        onSuccess: () => {
          setSummaryOpen(false);
          setSummaryText("");
          navigate("/app/journal/discoveries");
        },
      },
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] max-w-3xl mx-auto">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between px-1 py-3 shrink-0"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Button variant="ghost" size="icon" onClick={() => navigate("/app/journal")} className="rounded-xl">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 text-center">
          <Heading level="h1" className="text-xl font-bold text-foreground">Inner Explorer</Heading>
          <Body size="sm" color="muted" className="font-body">Guided inner exploration</Body>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowMethodPicker(true)}
          className="rounded-xl"
          aria-label="Choose method"
        >
          <Sparkles className="w-5 h-5" />
        </Button>
      </motion.div>

      {/* Chat Area */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <ScrollArea className="flex-1 p-4 space-y-4">
          <AnimatePresence mode="popLayout">
            {explorationMessages.length === 0 && activeMethod?.opening && (
              <motion.div
                className="flex justify-start"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="max-w-[85%] rounded-2xl glass-card px-4 py-3">
                  <Body size="sm" className="font-body leading-relaxed whitespace-pre-wrap">
                    {activeMethod.opening}
                  </Body>
                  <Body size="xs" color="muted" className="font-body mt-2 italic">
                    {activeMethod.invitation}
                  </Body>
                </div>
              </motion.div>
            )}
            {explorationMessages.map((msg, i) => (
              <motion.div
                key={`${msg.id}-${i}`}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === "user" ? "bg-primary/15 text-primary-foreground" : "glass-card text-foreground"}`}>
                  <Body size="sm" className="font-body leading-relaxed whitespace-pre-wrap">{msg.content}</Body>
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <motion.div
                className="flex justify-start"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="glass-card rounded-2xl px-4 py-3 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-primary animate-spin" />
                  <Body size="sm" color="muted" className="font-body">Listening…</Body>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </AnimatePresence>
        </ScrollArea>

        {/* Input Area */}
        <motion.div
          className="p-4 border-t border-border/20 bg-background/50 backdrop-blur-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2 mb-2">
            {activeMethod && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-display bg-primary/10 text-primary">
                <FamilyIcon family={activeMethod.family} className="w-3 h-3 inline mr-1" />
                {activeMethod.title}
              </span>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowMethodPicker(true)}
              className="ml-auto text-xs"
            >
              <ChevronDown className="w-3.5 h-3.5 mr-1" /> Change
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSummaryOpen(true)}
              disabled={!explorationId}
              className="text-xs"
              title="Finish this exploration and save what surfaced"
            >
              <BookmarkPlus className="w-3.5 h-3.5 mr-1" /> Save
            </Button>
          </div>
          <div className="flex gap-2">
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }}}
              placeholder="What do you notice? What arises?"
              className="flex-1 min-h-[48px] max-h-32 bg-transparent text-sm font-body text-foreground placeholder:text-muted-foreground/50 border border-border/30 rounded-xl px-3 py-2 outline-none focus:border-primary/30 resize-none"
              rows={1}
            />
            <Button
              onClick={handleSend}
              disabled={!message.trim() || isLoading || !explorationId}
              className="h-10 w-10 rounded-xl shrink-0 bg-primary/15 text-primary hover:bg-primary/25"
              aria-label="Send"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Method Picker Modal */}
      <AnimatePresence>
        {showMethodPicker && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowMethodPicker(false)}
          >
            <motion.div
              className="w-full max-w-xl max-h-[80vh] glass-card rounded-2xl overflow-hidden"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-border/20">
                <Heading level="h3" className="text-lg font-semibold text-foreground">Choose Exploration Method</Heading>
                <button onClick={() => setShowMethodPicker(false)} className="p-1 rounded-lg hover:bg-muted"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {EXPLORATION_FAMILIES.map((fam) => (
                    <button
                      key={fam.id}
                      onClick={() => setSelectedFamily(fam.id)}
                      className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-display transition-all ${fam.accent} ${selectedFamily === fam.id ? "bg-current/15 border border-current/25" : "glass-subtle text-muted-foreground/70 hover:text-foreground"}`}
                    >
                      {fam.label}
                    </button>
                  ))}
                </div>
                <Eyebrow color="default" className="capitalize">{selectedFamily} methods</Eyebrow>
                <div className="space-y-2">
                  {familyMethods.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => { setActiveMethodId(m.id); setShowMethodPicker(false); }}
                      className="w-full text-left p-3 rounded-xl glass-card hover:border-primary/20 transition-all group text-sm"
                    >
                      <div className="flex items-center justify-between">
                        <Heading level="h4" className="text-sm font-medium text-foreground group-hover:text-primary">{m.title}</Heading>
                        <Sparkles className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                      </div>
                      <Body size="xs" color="muted" className="font-body mt-1 line-clamp-2">{m.invitation}</Body>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save / Finish Modal */}
      <AnimatePresence>
        {summaryOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSummaryOpen(false)}
          >
            <motion.div
              className="w-full max-w-lg glass-card rounded-2xl overflow-hidden"
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 18 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-border/20">
                <Heading level="h3" className="text-lg font-semibold text-foreground">What surfaced</Heading>
                <button onClick={() => setSummaryOpen(false)} className="p-1 rounded-lg hover:bg-muted"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-4 space-y-4">
                <div>
                  <Eyebrow color="default">One observation to keep</Eyebrow>
                  <Textarea
                    value={observationText}
                    onChange={(e) => setObservationText(e.target.value)}
                    placeholder="What did you notice, in your own words?"
                    className="mt-1.5 min-h-[70px] bg-transparent text-sm font-body text-foreground placeholder:text-muted-foreground/50 border-border/30 rounded-xl resize-none"
                  />
                </div>
                <div>
                  <Eyebrow color="default">Exploration summary</Eyebrow>
                  <Textarea
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value)}
                    placeholder="What did this exploration open, if anything?"
                    className="mt-1.5 min-h-[70px] bg-transparent text-sm font-body text-foreground placeholder:text-muted-foreground/50 border-border/30 rounded-xl resize-none"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleSaveObservation}
                    disabled={!observationText.trim()}
                    className="rounded-xl font-display"
                  >
                    Save observation
                  </Button>
                  <Button
                    onClick={handleFinish}
                    disabled={!explorationId}
                    className="rounded-xl font-display bg-gradient-sunrise text-primary-foreground"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1" /> Finish
                  </Button>
                </div>
                <Body size="xs" color="muted" className="font-body">
                  Nothing is shared, interpreted, or turned into advice. This stays in your Journal.
                </Body>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Re-export families for this component
import { EXPLORATION_FAMILIES } from "@/data/journal/explorationRegistry";