import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta195Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Frame 5" detail="Make it fit your life." />;
}