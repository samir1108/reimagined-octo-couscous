import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom198Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Guide 5" detail="Let the meaning come to you." />;
}