import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative195Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pattern 5" detail="Play without a goal." />;
}