import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Quote 6" detail="Read it twice." />;
}