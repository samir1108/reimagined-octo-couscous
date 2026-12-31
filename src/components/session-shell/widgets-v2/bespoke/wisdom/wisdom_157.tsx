import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom157Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Light 3" detail="What does it ask of you?" />;
}