import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival164Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Doorway 4" detail="Begin where you are." />;
}