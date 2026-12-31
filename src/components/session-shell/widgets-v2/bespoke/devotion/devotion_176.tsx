import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion176Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Reverence 4" detail="Keep the thread." />;
}