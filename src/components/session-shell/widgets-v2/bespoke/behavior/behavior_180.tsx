import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior180Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Habit 5" detail="Make it easy to start." />;
}