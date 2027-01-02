import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta201Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Guide 6" detail="Make it fit your life." />;
}