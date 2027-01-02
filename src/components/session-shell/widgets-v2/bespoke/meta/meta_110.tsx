import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta110Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Style" detail="One preference at a time." />;
}