import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals166Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Energy 4" detail="What does the body report?" />;
}