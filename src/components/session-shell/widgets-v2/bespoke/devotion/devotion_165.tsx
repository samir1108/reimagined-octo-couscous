import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion165Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Japa 4" detail="Remember what matters." />;
}