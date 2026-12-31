import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion117Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Worship" detail="Remember what matters." />;
}