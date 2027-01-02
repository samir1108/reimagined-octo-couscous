import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals138Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Note 2" detail="No interpretation." />;
}