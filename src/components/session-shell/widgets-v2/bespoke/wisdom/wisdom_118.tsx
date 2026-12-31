import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom118Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Guide" detail="Sit with the line." />;
}