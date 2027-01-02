import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta134Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Container 2" detail="One preference at a time." />;
}