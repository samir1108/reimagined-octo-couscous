import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior160Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Habit 4" detail="Small, done today." />;
}