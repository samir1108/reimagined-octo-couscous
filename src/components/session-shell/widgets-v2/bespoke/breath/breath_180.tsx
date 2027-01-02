import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath180Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Calm Breath 5" detail="Notice the next breath." />;
}