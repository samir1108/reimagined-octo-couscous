import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom166Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Study 4" detail="Sit with the line." />;
}