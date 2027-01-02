import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals163Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="HRV 4" detail="Just the number." />;
}