import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival185Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Doorway 5" detail="Arrive as you are." />;
}