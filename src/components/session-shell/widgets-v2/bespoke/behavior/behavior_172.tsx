import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior172Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Step 4" detail="Small, done today." />;
}