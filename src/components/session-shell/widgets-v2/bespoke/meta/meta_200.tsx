import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Duration 6" detail="One preference at a time." />;
}