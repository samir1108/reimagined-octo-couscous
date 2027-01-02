import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals130Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Body Signal 2" detail="What does the body report?" />;
}