import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior130Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Consistency 2" detail="Small, done today." />;
}