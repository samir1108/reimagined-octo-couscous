import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta192Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Format 5" detail="Set the room." />;
}