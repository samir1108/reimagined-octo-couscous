import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom109Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Dharma" detail="What does it ask of you?" />;
}