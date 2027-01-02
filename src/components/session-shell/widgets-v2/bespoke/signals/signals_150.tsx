import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals150Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Body Signal 3" detail="No interpretation." />;
}