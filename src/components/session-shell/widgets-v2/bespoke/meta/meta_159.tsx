import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta159Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pace 3" detail="Make it fit your life." />;
}