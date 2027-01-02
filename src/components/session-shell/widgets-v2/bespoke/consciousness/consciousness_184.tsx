import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness184Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Being 5" detail="Who is aware of this?" />;
}