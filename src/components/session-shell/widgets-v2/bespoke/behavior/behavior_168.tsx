import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior168Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Practice 4" detail="Make it easy to start." />;
}