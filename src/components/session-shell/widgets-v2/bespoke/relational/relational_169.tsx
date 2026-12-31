import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational169Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Trust 4" detail="Speak for yourself." />;
}