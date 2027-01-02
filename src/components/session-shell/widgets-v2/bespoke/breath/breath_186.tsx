import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath186Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sigh Reset 5" detail="Notice the next breath." />;
}