import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior153Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Goal 3" detail="Do it without commentary." />;
}