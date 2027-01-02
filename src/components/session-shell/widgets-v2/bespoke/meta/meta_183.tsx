import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta183Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Privacy 5" detail="Make it fit your life." />;
}