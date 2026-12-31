import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior201Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Action 6" detail="Do it without commentary." />;
}