import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion105Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Japa" detail="Remember what matters." />;
}