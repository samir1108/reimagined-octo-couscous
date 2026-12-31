import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration103Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Insight" detail="Carry one thing forward." />;
}