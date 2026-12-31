import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration145Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Complete 3" detail="Carry one thing forward." />;
}