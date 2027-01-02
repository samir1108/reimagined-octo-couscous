import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival179Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Here Now 4" detail="Arrive as you are." />;
}