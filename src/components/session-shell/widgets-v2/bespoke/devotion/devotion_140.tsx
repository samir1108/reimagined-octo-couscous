import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion140Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mantra 3" detail="Keep the thread." />;
}