import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival137Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Here Now 2" detail="Arrive as you are." />;
}