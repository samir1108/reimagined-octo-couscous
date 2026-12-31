import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior183Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Commitment 5" detail="Do it without commentary." />;
}