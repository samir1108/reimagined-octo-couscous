import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness118Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Are" detail="Who is aware of this?" />;
}