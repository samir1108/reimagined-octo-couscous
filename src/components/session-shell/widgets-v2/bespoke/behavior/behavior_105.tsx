import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior105Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Trigger" detail="Do it without commentary." />;
}