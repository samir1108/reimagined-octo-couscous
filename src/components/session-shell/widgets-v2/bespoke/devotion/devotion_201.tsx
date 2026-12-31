import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion201Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Prayer 6" detail="Remember what matters." />;
}