import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational102Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Empathy" detail="One honest sentence." />;
}