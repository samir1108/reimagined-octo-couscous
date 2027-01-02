import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sleep 6" detail="No interpretation." />;
}