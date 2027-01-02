import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta152Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Format 3" detail="One preference at a time." />;
}