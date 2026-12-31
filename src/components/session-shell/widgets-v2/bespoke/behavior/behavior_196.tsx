import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior196Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Will 5" detail="Small, done today." />;
}