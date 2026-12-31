import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior135Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Effort 2" detail="Do it without commentary." />;
}