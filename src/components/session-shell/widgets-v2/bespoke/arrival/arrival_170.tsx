import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival170Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gateway 4" detail="Begin where you are." />;
}