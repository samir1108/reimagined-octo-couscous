import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals115Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sense" detail="Just the number." />;
}