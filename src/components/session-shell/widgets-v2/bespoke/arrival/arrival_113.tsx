import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival113Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Rooting" detail="Arrive as you are." />;
}