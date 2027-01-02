import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals148Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Calm 3" detail="What does the body report?" />;
}