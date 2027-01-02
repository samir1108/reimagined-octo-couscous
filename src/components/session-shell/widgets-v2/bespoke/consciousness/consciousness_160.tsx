import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness160Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Observer 4" detail="Who is aware of this?" />;
}