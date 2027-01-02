import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival102Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Welcome" detail="Nothing to prepare." />;
}