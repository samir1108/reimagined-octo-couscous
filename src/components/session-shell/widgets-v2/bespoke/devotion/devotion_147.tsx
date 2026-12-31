import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion147Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Devotion 3" detail="Remember what matters." />;
}