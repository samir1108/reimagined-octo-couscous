import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals190Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Body Signal 5" detail="What does the body report?" />;
}