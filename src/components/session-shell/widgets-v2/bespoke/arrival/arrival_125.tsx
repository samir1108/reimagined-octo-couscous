import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival125Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="First Step 2" detail="Arrive as you are." />;
}