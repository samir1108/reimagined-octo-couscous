import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom169Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Dharma 4" detail="What does it ask of you?" />;
}