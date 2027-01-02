import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath150Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Fire Breath 3" detail="Notice the next breath." />;
}