import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival149Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gateway 3" detail="Arrive as you are." />;
}