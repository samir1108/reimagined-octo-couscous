import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration133Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Thread 2" detail="Carry one thing forward." />;
}