import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior159Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pattern 3" detail="Do it without commentary." />;
}