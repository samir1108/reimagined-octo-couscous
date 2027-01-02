import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness148Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Quiet 3" detail="Who is aware of this?" />;
}