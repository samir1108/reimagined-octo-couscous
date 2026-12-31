import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion153Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sacred 3" detail="Remember what matters." />;
}