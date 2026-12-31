import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom148Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Contemplate 3" detail="Sit with the line." />;
}