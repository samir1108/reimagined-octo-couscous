import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Layout 3" detail="Choose the shape of practice." />;
}