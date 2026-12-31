import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Commitment 6" detail="One clear action." />;
}