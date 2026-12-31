import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational162Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Empathy 4" detail="One honest sentence." />;
}