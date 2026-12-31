import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior140Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Habit 3" detail="Keep the promise." />;
}