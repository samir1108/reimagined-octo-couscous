import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior154Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Intention 3" detail="Small, done today." />;
}