import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior178Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Response 4" detail="Small, done today." />;
}