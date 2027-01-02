import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals164Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sleep 4" detail="Notice the trend." />;
}