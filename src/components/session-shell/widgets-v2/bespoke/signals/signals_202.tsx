import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals202Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Breath Rate 6" detail="What does the body report?" />;
}