import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival104Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="First Step" detail="Begin where you are." />;
}