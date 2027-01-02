import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness202Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Awareness 6" detail="Who is aware of this?" />;
}