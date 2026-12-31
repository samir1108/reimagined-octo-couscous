import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior161Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Action 4" detail="One clear action." />;
}