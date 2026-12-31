import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior143Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Commitment 3" detail="One clear action." />;
}