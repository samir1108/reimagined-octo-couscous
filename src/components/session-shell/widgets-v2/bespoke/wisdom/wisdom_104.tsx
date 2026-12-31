import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom104Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Line" detail="Keep one phrase." />;
}