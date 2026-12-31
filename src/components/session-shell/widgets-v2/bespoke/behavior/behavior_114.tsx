import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior114Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Intention" detail="Make it easy to start." />;
}