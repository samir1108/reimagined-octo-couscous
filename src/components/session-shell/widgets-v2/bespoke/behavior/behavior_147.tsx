import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior147Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Routine 3" detail="Do it without commentary." />;
}