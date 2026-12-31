import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative118Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Flow" detail="Make something the mind cannot argue with." />;
}