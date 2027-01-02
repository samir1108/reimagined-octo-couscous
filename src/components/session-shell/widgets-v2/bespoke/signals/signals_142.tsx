import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals142Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Breath Rate 3" detail="What does the body report?" />;
}