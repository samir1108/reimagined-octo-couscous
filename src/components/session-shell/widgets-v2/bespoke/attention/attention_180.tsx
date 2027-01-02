import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention180Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Focus 5" detail="One breath at a time." />;
}