import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta140Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Duration 3" detail="One preference at a time." />;
}