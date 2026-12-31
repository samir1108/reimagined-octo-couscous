import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Habit 6" detail="Keep the promise." />;
}