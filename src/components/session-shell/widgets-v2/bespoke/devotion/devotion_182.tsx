import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion182Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Offering 5" detail="Keep the thread." />;
}