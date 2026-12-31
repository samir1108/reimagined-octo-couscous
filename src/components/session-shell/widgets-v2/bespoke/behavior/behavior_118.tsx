import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior118Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Response" detail="Small, done today." />;
}