import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival143Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Doorway 3" detail="Arrive as you are." />;
}