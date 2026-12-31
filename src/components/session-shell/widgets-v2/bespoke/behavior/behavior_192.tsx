import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior192Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Step 5" detail="Make it easy to start." />;
}