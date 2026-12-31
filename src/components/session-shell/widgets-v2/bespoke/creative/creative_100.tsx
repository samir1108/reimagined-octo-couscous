import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative100Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Draw" detail="Make something the mind cannot argue with." />;
}