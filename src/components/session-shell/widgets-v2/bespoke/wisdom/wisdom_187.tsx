import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom187Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Read 5" detail="What does it ask of you?" />;
}