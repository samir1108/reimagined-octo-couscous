import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta118Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Time" detail="Shape the container." />;
}