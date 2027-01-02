import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta133Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Structure 2" detail="Choose the shape of practice." />;
}