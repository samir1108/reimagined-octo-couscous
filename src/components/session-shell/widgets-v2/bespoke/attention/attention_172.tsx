import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention172Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Open Awareness 4" detail="Notice the next breath." />;
}