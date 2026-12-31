import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior124Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Plan 2" detail="Small, done today." />;
}