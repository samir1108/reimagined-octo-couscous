import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom139Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Master 2" detail="What does it ask of you?" />;
}