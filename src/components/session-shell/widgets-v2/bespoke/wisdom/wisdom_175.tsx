import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Understanding 4" detail="What does it ask of you?" />;
}