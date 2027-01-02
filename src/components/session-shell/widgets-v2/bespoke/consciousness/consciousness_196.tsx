import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness196Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Is 5" detail="Who is aware of this?" />;
}