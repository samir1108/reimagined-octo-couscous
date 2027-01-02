import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals160Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pulse 4" detail="What does the body report?" />;
}