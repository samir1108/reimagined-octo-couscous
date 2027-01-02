import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta114Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Container" detail="Set the room." />;
}