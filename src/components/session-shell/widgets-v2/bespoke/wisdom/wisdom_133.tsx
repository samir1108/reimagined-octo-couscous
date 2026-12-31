import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom133Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Insight 2" detail="What does it ask of you?" />;
}