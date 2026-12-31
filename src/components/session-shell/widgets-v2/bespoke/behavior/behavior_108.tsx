import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior108Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Practice" detail="Make it easy to start." />;
}