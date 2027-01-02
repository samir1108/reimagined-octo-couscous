import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention174Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bare Attention 4" detail="One breath at a time." />;
}