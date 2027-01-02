import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival101Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Doorway" detail="Arrive as you are." />;
}