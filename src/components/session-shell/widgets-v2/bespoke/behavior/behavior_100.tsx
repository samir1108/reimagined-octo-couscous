import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior100Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Habit" detail="Small, done today." />;
}