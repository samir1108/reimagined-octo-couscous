import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta139Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pace 2" detail="Choose the shape of practice." />;
}