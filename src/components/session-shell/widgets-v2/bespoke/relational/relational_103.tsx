import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational103Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Boundary" detail="Speak for yourself." />;
}