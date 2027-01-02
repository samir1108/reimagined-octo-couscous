import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival161Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Soft Landing 3" detail="Arrive as you are." />;
}