import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion104Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Arati" detail="Keep the thread." />;
}