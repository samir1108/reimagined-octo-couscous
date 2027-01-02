import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness142Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Awareness 3" detail="Who is aware of this?" />;
}