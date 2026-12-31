import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion129Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Surrender 2" detail="Remember what matters." />;
}