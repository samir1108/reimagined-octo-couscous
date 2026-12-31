import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion171Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Grace 4" detail="Remember what matters." />;
}