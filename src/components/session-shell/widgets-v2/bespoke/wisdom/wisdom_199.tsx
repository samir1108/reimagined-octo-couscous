import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom199Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Master 5" detail="What does it ask of you?" />;
}