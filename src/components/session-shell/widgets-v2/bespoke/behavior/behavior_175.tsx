import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Effort 4" detail="Name the next step." />;
}