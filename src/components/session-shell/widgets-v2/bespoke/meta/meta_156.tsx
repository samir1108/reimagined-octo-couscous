import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta156Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Shell 3" detail="Set the room." />;
}