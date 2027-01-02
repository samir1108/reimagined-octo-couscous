import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness112Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Fullness" detail="Who is aware of this?" />;
}