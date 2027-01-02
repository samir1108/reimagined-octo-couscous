import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals139Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Log 2" detail="Just the number." />;
}