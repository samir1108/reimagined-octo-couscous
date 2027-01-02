import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta170Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Style 4" detail="One preference at a time." />;
}