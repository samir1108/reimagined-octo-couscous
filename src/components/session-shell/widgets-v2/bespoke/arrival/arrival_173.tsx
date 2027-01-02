import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival173Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Coming Home 4" detail="Arrive as you are." />;
}