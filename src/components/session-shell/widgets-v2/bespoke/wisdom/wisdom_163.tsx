import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom163Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Quote 4" detail="What does it ask of you?" />;
}