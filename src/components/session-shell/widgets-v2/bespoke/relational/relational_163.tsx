import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational163Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Boundary 4" detail="Speak for yourself." />;
}