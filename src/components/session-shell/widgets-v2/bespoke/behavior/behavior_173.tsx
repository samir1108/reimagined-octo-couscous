import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior173Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Goal 4" detail="One clear action." />;
}