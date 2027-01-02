import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath190Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Fire Breath 5" detail="Nothing to force." />;
}