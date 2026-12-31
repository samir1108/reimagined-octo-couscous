import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior150Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Consistency 3" detail="Make it easy to start." />;
}