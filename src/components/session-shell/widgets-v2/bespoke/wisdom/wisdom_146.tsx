import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom146Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Study 3" detail="Keep one phrase." />;
}