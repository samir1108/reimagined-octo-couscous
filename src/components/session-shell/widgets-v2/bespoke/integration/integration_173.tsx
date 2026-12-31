import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration173Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Thread 4" detail="One line to keep." />;
}