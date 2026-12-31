import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration179Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="All 4" detail="One line to keep." />;
}