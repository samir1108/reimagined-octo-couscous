import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta164Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pause 4" detail="One preference at a time." />;
}