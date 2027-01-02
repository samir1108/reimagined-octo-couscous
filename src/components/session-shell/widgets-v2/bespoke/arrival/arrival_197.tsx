import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival197Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Rooting 5" detail="Arrive as you are." />;
}