import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior152Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Step 3" detail="Keep the promise." />;
}