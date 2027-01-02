import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals104Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sleep" detail="Notice the trend." />;
}