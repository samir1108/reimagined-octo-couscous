import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival122Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Doorway 2" detail="Begin where you are." />;
}