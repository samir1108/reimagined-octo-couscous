import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior165Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Trigger 4" detail="Do it without commentary." />;
}