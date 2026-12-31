import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior107Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Routine" detail="One clear action." />;
}