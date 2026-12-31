import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration163Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Insight 4" detail="Carry one thing forward." />;
}