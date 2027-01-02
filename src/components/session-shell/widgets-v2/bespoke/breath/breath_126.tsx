import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath126Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sigh Reset 2" detail="Notice the next breath." />;
}