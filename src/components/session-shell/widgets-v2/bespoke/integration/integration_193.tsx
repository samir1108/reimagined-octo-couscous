import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration193Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Thread 5" detail="Carry one thing forward." />;
}