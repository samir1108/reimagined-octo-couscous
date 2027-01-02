import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath138Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Flow 2" detail="Notice the next breath." />;
}