import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom176Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Wisdom 4" detail="Keep one phrase." />;
}