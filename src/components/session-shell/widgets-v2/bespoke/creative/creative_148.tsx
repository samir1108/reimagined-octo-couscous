import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative148Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Visualize 3" detail="Make something the mind cannot argue with." />;
}