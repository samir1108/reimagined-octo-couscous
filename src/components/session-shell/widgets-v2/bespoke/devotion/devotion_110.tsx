import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion110Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Faith" detail="Keep the thread." />;
}