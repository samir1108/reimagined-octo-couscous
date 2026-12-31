import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative159Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Play 3" detail="Play without a goal." />;
}