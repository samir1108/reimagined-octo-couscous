import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Plan 6" detail="Make it easy to start." />;
}