import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta193Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Structure 5" detail="Choose the shape of practice." />;
}