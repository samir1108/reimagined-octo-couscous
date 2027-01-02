import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness106Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="I" detail="Who is aware of this?" />;
}