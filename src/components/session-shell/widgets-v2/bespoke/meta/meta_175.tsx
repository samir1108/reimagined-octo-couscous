import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Frame 4" detail="Choose the shape of practice." />;
}