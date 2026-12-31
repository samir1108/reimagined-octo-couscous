import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration199Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="All 5" detail="Carry one thing forward." />;
}