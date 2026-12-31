import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom172Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Truth 4" detail="Sit with the line." />;
}