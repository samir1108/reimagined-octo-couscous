import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival107Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gateway" detail="Arrive as you are." />;
}