import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom121Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sutra 2" detail="What does it ask of you?" />;
}