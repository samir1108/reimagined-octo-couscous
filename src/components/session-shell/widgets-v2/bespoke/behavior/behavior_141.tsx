import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior141Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Action 3" detail="Do it without commentary." />;
}