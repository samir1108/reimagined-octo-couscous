import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational199Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gratitude 5" detail="Speak for yourself." />;
}