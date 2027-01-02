import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta176Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Shell 4" detail="One preference at a time." />;
}