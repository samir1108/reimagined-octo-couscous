import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior156Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Will 3" detail="Make it easy to start." />;
}