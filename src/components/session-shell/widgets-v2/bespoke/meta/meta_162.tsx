import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta162Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ambient 4" detail="Set the room." />;
}