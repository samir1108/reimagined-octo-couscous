import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior104Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Plan" detail="Keep the promise." />;
}