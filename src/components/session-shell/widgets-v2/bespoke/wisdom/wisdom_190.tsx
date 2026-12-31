import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom190Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Path 5" detail="Sit with the line." />;
}