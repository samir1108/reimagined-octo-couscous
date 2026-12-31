import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Way 3" detail="What does it ask of you?" />;
}