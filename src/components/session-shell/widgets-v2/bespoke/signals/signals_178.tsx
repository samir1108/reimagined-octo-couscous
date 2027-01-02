import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals178Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Note 4" detail="What does the body report?" />;
}