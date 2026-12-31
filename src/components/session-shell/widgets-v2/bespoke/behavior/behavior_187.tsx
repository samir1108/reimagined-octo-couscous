import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior187Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Routine 5" detail="Name the next step." />;
}