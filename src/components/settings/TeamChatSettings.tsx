import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bot, ChevronRight, Headset } from "lucide-react";
import { Button, Switch } from "@/design-system";
import {
  getTeamChatAiPreference, setTeamChatAiPreference, useTeamChatUnread,
} from "@/hooks/useTeamChat";

/**
 * Settings entry point for Team & AI support chat.
 * The AI preference is stored locally and applied to new conversations.
 */
export default function TeamChatSettings() {
  const navigate = useNavigate();
  const { data: unread = 0 } = useTeamChatUnread();
  const [aiEnabled, setAiEnabled] = useState(() => getTeamChatAiPreference());

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15">
          <Headset className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-display font-semibold text-foreground text-sm">Team & AI Support</h3>
            {unread > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">
                {unread}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground font-body">
            Chat with the team about anything in the app — features, bugs, credits or your account. The AI assistant answers instantly and the team can take over.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-muted/30 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-primary" />
          <div>
            <p className="text-xs font-body text-foreground">AI assistant in new chats</p>
            <p className="text-[10px] font-body text-muted-foreground">Get an instant reply before the team sees it.</p>
          </div>
        </div>
        <Switch
          checked={aiEnabled}
          onCheckedChange={(next) => {
            setAiEnabled(next);
            setTeamChatAiPreference(next);
          }}
          aria-label="Toggle AI assistant for new conversations"
        />
      </div>

      <Button
        variant="outline"
        className="w-full rounded-xl font-display text-xs"
        onClick={() => navigate("/app/team-chat")}
      >
        Open support chat
        <ChevronRight className="ml-1 h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
