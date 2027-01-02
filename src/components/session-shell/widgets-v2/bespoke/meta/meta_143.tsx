import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta143Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Privacy 3" detail="How should this sit?" />;
}