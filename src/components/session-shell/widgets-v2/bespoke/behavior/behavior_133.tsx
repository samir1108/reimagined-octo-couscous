import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior133Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Goal 2" detail="Name the next step." />;
}