import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta108Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mode" detail="Set the room." />;
}