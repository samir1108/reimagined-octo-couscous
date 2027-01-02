import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Privacy 6" detail="How should this sit?" />;
}