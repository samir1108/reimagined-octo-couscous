import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta132Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Format 2" detail="Set the room." />;
}