import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals196Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Detect 5" detail="What does the body report?" />;
}