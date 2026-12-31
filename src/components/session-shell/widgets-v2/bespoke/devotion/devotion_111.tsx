import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion111Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Grace" detail="Remember what matters." />;
}