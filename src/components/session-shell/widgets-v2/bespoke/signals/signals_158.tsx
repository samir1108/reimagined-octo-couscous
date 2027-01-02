import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals158Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Note 3" detail="Notice the trend." />;
}