import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals110Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Body Signal" detail="Notice the trend." />;
}