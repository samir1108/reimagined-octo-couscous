import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention196Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Alert 5" detail="Notice the next breath." />;
}