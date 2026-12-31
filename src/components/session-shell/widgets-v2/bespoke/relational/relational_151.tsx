import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Presence 3" detail="Speak for yourself." />;
}