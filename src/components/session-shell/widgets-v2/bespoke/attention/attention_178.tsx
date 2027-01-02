import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention178Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Clear 4" detail="Notice the next breath." />;
}