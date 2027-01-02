import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival167Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="First Step 4" detail="Arrive as you are." />;
}