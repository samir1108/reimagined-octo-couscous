import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals136Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Detect 2" detail="What does the body report?" />;
}