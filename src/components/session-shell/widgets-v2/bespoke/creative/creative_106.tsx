import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative106Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Create" detail="Make something the mind cannot argue with." />;
}