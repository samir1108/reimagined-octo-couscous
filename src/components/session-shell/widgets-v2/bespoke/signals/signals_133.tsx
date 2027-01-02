import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals133Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Monitor 2" detail="Just the number." />;
}