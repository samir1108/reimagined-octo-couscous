import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior181Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Action 5" detail="Name the next step." />;
}