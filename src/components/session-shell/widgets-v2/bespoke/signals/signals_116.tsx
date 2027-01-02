import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals116Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Detect" detail="Notice the trend." />;
}