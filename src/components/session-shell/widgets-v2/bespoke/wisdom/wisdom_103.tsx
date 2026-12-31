import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom103Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Quote" detail="What does it ask of you?" />;
}