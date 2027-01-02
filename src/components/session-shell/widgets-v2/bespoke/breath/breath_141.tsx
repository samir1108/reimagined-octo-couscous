import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath141Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Deep Exhale 3" detail="Let attention rest here." />;
}