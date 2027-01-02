import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival188Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="First Step 5" detail="Begin where you are." />;
}