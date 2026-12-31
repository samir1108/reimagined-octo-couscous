import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom115Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Understanding" detail="What does it ask of you?" />;
}