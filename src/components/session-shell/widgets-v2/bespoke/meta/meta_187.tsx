import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta187Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Preferences 5" detail="Choose the shape of practice." />;
}