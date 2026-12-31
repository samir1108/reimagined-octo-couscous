import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Insight 6" detail="One line to keep." />;
}