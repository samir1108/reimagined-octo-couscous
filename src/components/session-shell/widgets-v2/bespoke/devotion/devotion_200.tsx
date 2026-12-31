import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mantra 6" detail="Keep the thread." />;
}