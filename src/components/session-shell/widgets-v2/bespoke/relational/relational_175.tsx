import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Support 4" detail="Speak for yourself." />;
}