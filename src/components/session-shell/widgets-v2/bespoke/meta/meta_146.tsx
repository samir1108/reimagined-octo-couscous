import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta146Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Settings 3" detail="One preference at a time." />;
}